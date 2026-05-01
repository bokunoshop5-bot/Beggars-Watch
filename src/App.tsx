/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Info, 
  Search, 
  Bell, 
  User, 
  Download, 
  ChevronRight, 
  Star, 
  Clock,
  X,
  Plus,
  MessageSquare,
  ChevronDown,
  Check,
  Pause,
  RefreshCw,
  Trash2,
  Volume2,
  Volume1,
  VolumeX,
  Video,
  Settings,
  Moon,
  Sun
} from 'lucide-react';
import { UserProfile, Movie, DownloadTask, DownloadStatus } from './types';
import { fetchMoviesAction, SEED_MOVIES, searchMoviesAction } from './services/movieService';
import { cn } from './lib/utils';

const INITIAL_PROFILES: UserProfile[] = [
  {
    id: '1',
    name: 'Beggars Admin',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists-neutral/svg?seed=Admin&backgroundColor=ffffff',
    color: 'from-gray-400 to-white',
    myList: [],
    recentlyWatched: ['1', '2'],
    watchHistory: { '1': 35, '2': 62 },
    downloadTasks: []
  },
  {
    id: '2',
    name: 'Cinematic Guest',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists-neutral/svg?seed=Guest&backgroundColor=ffffff',
    color: 'from-gray-300 to-gray-100',
    myList: [],
    recentlyWatched: [],
    watchHistory: {},
    downloadTasks: []
  },
  {
    id: '3',
    name: 'Kids Archive',
    avatarUrl: 'https://api.dicebear.com/7.x/notionists-neutral/svg?seed=Kids&backgroundColor=ffffff',
    color: 'from-white to-gray-200',
    myList: [],
    recentlyWatched: [],
    watchHistory: {},
    downloadTasks: []
  }
];

function BeggarsLogo({ className }: { className?: string }) {
  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      <svg viewBox="0 0 100 120" className="w-full h-full drop-shadow-2xl">
        {/* Bucket Body */}
        <path 
          d="M25 50 L75 50 L82 110 L18 110 Z" 
          fill="white" 
          stroke="#ef4444" 
          strokeWidth="1"
        />
        
        {/* Stripes */}
        {[35, 50, 65].map((x, i) => (
          <path 
            key={i}
            d={`M${x-5} 50 L${x+5} 50 L${x+7} 110 L${x-7} 110 Z`} 
            fill="#ef4444" 
          />
        ))}

        {/* Popcorn on Top */}
        <g fill="#fbbf24">
          <circle cx="35" cy="45" r="8" />
          <circle cx="50" cy="42" r="9" />
          <circle cx="65" cy="45" r="8" />
          <circle cx="42" cy="38" r="7" />
          <circle cx="58" cy="38" r="7" />
        </g>

        {/* Vintage Camera */}
        <g transform="translate(40, 5) scale(0.4)" fill="#ef4444">
          {/* Main Body */}
          <rect x="0" y="20" width="40" height="30" rx="4" />
          {/* Lenses/Reels */}
          <circle cx="15" cy="15" r="12" />
          <circle cx="45" cy="15" r="10" />
          {/* Lens focus */}
          <path d="M40 30 L60 20 L60 50 Z" />
          {/* Tripod nub */}
          <rect x="15" y="50" width="10" height="5" />
        </g>

        {/* "BW" Text */}
        <text 
          x="50" 
          y="85" 
          textAnchor="middle" 
          fill="#fbbf24" 
          className="text-[24px] font-black italic select-none"
          style={{ filter: 'drop-shadow(2px 2px 0px rgba(0,0,0,0.5))' }}
        >
          BW
        </text>
      </svg>
    </div>
  );
}

export default function App() {
  const [movies, setMovies] = useState<Movie[]>(SEED_MOVIES);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [playingMovie, setPlayingMovie] = useState<Movie | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [featuredMovie, setFeaturedMovie] = useState<Movie | null>(SEED_MOVIES[0]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  
  // Profile State
  const [profiles, setProfiles] = useState<UserProfile[]>(INITIAL_PROFILES);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  
  const activeProfile = profiles.find(p => p.id === activeProfileId);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  const handleAddProfile = () => {
    if (profiles.length >= 5) return;
    
    const colors = [
      'from-purple-500 to-indigo-500',
      'from-red-500 to-orange-500',
      'from-cyan-500 to-blue-500',
      'from-pink-500 to-rose-500',
      'from-teal-500 to-emerald-500'
    ];
    
    const newProfile: UserProfile = {
      id: Date.now().toString(),
      name: `Explorer ${profiles.length + 1}`,
      avatarUrl: `https://api.dicebear.com/7.x/notionists-neutral/svg?seed=${Date.now()}&backgroundColor=ffffff`,
      color: colors[profiles.length % colors.length],
      myList: [],
      recentlyWatched: [],
      watchHistory: {},
      downloadTasks: []
    };
    
    setProfiles(prev => [...prev, newProfile]);
  };

  // Apply theme class to document
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Check notification permission on mount
  useEffect(() => {
    if ("Notification" in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) return;
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    if (permission === 'granted') {
      new Notification("Beggars Watch", {
        body: "Notifications enabled! We'll alert you when downloads complete.",
        icon: "https://api.dicebear.com/7.x/notionists-neutral/svg?seed=Admin&backgroundColor=ffffff"
      });
    }
  };

  const triggerFileSave = (movie: Movie) => {
    // Create a virtual file stub for the download
    const content = `Beggars Watch Cinematic Archive\nMovie: ${movie.title}\nID: ${movie.id}\nQuality: Ultra HD 4K\nTimestamp: ${new Date().toISOString()}\n\nThis movie has been securely downloaded and added to your device library.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${movie.title.replace(/\s+/g, '_')}_4K.library`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    if (Notification.permission === 'granted') {
      new Notification("Download Complete", {
        body: `${movie.title} has been saved to your downloads folder.`,
        icon: movie.posterUrl
      });
    }
  };

  // My List & Downloads
  const [myList, setMyList] = useState<Movie[]>([]);
  const [downloadTasks, setDownloadTasks] = useState<DownloadTask[]>([]);
  const [activeTab, setActiveTab] = useState<'home' | 'list' | 'downloads' | 'settings'>('home');

  // Watch Progress State (movieId -> percentage)
  const [watchHistory, setWatchHistory] = useState<Record<string, number>>({});
  const [recentlyWatched, setRecentlyWatched] = useState<string[]>([]);

  // Initialize data when profile changes
  useEffect(() => {
    if (activeProfile) {
      setMyList(activeProfile.myList);
      setDownloadTasks(activeProfile.downloadTasks);
      setWatchHistory(activeProfile.watchHistory);
      setRecentlyWatched(activeProfile.recentlyWatched);
      setActiveTab('home');
    }
  }, [activeProfileId]);

  // Sync back to profiles
  useEffect(() => {
    if (activeProfileId) {
      setProfiles(prev => prev.map(p => p.id === activeProfileId ? {
        ...p,
        myList,
        downloadTasks,
        watchHistory,
        recentlyWatched
      } : p));
    }
  }, [myList, downloadTasks, watchHistory, recentlyWatched, activeProfileId]);

  // Background Download Simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setDownloadTasks(prev => {
        let hasJustFinished = false;
        let finishedMovieId = '';

        const newTasks = prev.map(task => {
          if (task.status === 'downloading' && task.progress < 100) {
            const increment = Math.random() * 2 + 1.5;
            const nextProgress = Math.min(100, task.progress + increment);
            
            if (nextProgress === 100) {
              hasJustFinished = true;
              finishedMovieId = task.movieId;
            }

            return {
              ...task,
              progress: nextProgress,
              status: nextProgress === 100 ? 'completed' : 'downloading',
              downloadedAt: nextProgress === 100 ? Date.now() : undefined
            };
          }
          return task;
        });

        if (hasJustFinished) {
          const movie = movies.find(m => m.id === finishedMovieId);
          if (movie) triggerFileSave(movie);
        }

        return newTasks;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [movies]);

  const handleToggleDownloadStatus = (movieId: string) => {
    setDownloadTasks(prev => prev.map(task => {
      if (task.movieId === movieId) {
        if (task.status === 'downloading') return { ...task, status: 'paused' };
        if (task.status === 'paused') return { ...task, status: 'downloading' };
      }
      return task;
    }));
  };

  const handleDeleteDownload = (movieId: string) => {
    setDownloadTasks(prev => prev.filter(task => task.movieId !== movieId));
  };

  const trackRecency = (movieId: string) => {
    setRecentlyWatched(prev => {
      const filtered = prev.filter(id => id !== movieId);
      return [movieId, ...filtered].slice(0, 5);
    });
  };

  const handlePlayOffline = (movieId: string) => {
    trackRecency(movieId);

    const movie = movies.find(m => m.id === movieId);
    if (movie) {
      setPlayingMovie(movie);
    }

    // Simulate watching the movie by setting some progress
    setWatchHistory(prev => {
      const current = prev[movieId] || 0;
      const next = current >= 95 ? 0 : current + 15;
      return { ...prev, [movieId]: next };
    });
  };

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | 'All'>('All');
  const [selectedYear, setSelectedYear] = useState<string | 'All'>('All');
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'rating' | 'year' | 'title'>('rating');
  const [showFilters, setShowFilters] = useState(false);

  // Automated Search with Debounce
  useEffect(() => {
    if (!searchQuery.trim()) return;

    const timeoutId = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await searchMoviesAction(searchQuery);
        if (results && results.length > 0) {
          // Merge results with existing movies to avoid duplicate IDs if possible, 
          // or just prepend them to the list for immediate visibility
          setMovies(prev => {
            const existingIds = new Set(prev.map(m => m.id));
            const uniqueResults = results.filter(m => !existingIds.has(m.id));
            return [...uniqueResults, ...prev];
          });
        }
      } catch (error) {
        console.error("Search automation failed:", error);
      } finally {
        setIsSearching(false);
      }
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);

    async function loadMovies() {
      const data = await fetchMoviesAction();
      if (data && data.length > 0) {
        setMovies(data);
        setFeaturedMovie(data[0]);
      }
      setIsLoading(false);
    }
    loadMovies();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const genres = useMemo(() => {
    const allGenres = movies.flatMap(m => m.genre);
    return ['All', ...Array.from(new Set(allGenres))];
  }, [movies]);

  const years = useMemo(() => {
    const allYears = movies.map(m => m.year);
    const uniqueYears = Array.from(new Set(allYears));
    const sorted = uniqueYears.sort((a: number, b: number) => b - a);
    return ['All', ...sorted.map(String)];
  }, [movies]);

  const filteredMovies = useMemo(() => {
    return movies
      .filter(movie => {
        const matchesSearch = movie.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             movie.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesGenre = selectedGenre === 'All' || movie.genre.includes(selectedGenre);
        const matchesYear = selectedYear === 'All' || movie.year.toString() === selectedYear;
        const matchesRating = movie.rating >= minRating;
        return matchesSearch && matchesGenre && matchesYear && matchesRating;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'year') return b.year - a.year;
        return a.title.localeCompare(b.title);
      });
  }, [movies, searchQuery, selectedGenre, selectedYear, minRating, sortBy]);

  const isFiltering = searchQuery !== '' || selectedGenre !== 'All' || selectedYear !== 'All' || minRating > 0;

  if (isLoading) {
    return (
      <div className="h-screen w-full bg-background flex flex-col items-center justify-center gap-6 text-foreground">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
          className="w-24 h-24 relative"
        >
          <BeggarsLogo className="w-full h-full" />
        </motion.div>
        <p className="text-white/20 text-[10px] tracking-[0.4em] uppercase font-bold">Synchronizing with IMDb Master Feed</p>
      </div>
    );
  }

  if (!activeProfileId) {
    return (
      <div className="h-screen w-full bg-background flex flex-col items-center justify-center relative overflow-hidden text-foreground">
        {/* Cinematic Background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-1/4 w-[1000px] h-[1000px] bg-yellow-900/10 blur-[150px] rounded-full -translate-y-1/2" />
          <div className="absolute bottom-0 right-1/4 w-[800px] h-[800px] bg-blue-900/10 blur-[150px] rounded-full translate-y-1/2" />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-4xl px-4 md:px-12 text-center"
        >
          <h2 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter mb-10 md:mb-16 drop-shadow-2xl">
            Who's Exploring?
          </h2>

          <div className="flex flex-wrap justify-center gap-6 md:gap-12">
            {profiles.map((profile, i) => (
              <motion.div
                key={profile.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => setActiveProfileId(profile.id)}
                className="group cursor-pointer flex flex-col items-center gap-4 md:gap-6"
              >
                <div className={cn(
                  "w-28 h-28 md:w-44 md:h-44 rounded-2xl overflow-hidden p-1 bg-white/5 border border-white/5 group-hover:border-white/40 transition-all duration-500 scale-95 group-hover:scale-105 shadow-2xl relative",
                  "after:absolute after:inset-0 after:bg-gradient-to-t after:from-black/60 after:to-transparent after:opacity-0 group-hover:after:opacity-100 transition-opacity"
                )}>
                  <img 
                    src={profile.avatarUrl} 
                    alt={profile.name} 
                    className="w-full h-full object-cover grayscale-[40%] group-hover:grayscale-0 transition-all duration-700 rounded-xl" 
                  />
                  <div className={cn(
                    "absolute inset-0 border-4 border-transparent group-hover:border-yellow-500 rounded-xl transition-all duration-300 z-20"
                  )} />
                </div>
                <span className="text-sm md:text-xl font-black uppercase tracking-[0.2em] italic text-white/40 group-hover:text-yellow-500 transition-colors drop-shadow-lg text-center max-w-[120px] line-clamp-1">
                  {profile.name}
                </span>
              </motion.div>
            ))}

            {profiles.length < 5 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: profiles.length * 0.1 }}
                onClick={handleAddProfile}
                className="group cursor-pointer flex flex-col items-center gap-4 md:gap-6"
              >
                <div className="w-28 h-28 md:w-44 md:h-44 rounded-2xl flex items-center justify-center bg-white/5 border border-dashed border-white/10 group-hover:bg-white/10 group-hover:border-white/40 transition-all duration-500 scale-95 hover:scale-100">
                  <Plus className="w-8 h-8 md:w-12 md:h-12 text-white/20 group-hover:text-white transition-colors" />
                </div>
                <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.4em] text-white/20 group-hover:text-white transition-colors">
                  Add Profile
                </span>
              </motion.div>
            )}
          </div>

          <button className="mt-16 md:mt-24 brutal-btn-outline px-8 md:px-12 h-12 md:h-14 opacity-30 hover:opacity-100">
            Manage Profiles
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Sidebar Navigation (Desktop) */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-20 glass-sidebar flex-col items-center py-10 space-y-12 z-50 transition-colors duration-300">
        <div 
          className="w-12 h-12 flex items-center justify-center cursor-pointer group"
          onClick={() => setActiveTab('home')}
        >
          <div className="relative w-12 h-12 transition-transform group-hover:scale-110">
            <BeggarsLogo className="w-full h-full" />
          </div>
        </div>
        <div className="flex flex-col space-y-10 text-white/30">
          {[
            { id: 'home', icon: <Search className="w-5 h-5" />, label: 'Discover' },
            { id: 'list', icon: <Plus className="w-5 h-5" />, label: 'My List', count: myList.length },
            { id: 'downloads', icon: <Download className="w-5 h-5" />, label: 'Downloads', count: downloadTasks.length },
            { id: 'settings', icon: <Settings className="w-5 h-5" />, label: 'Settings' },
            { id: 'profile', icon: <User className="w-5 h-5" />, label: 'Account' },
            { id: 'notifications', icon: <Bell className="w-5 h-5" />, label: 'Alerts' },
          ].map((item, i) => (
            <motion.div 
              key={i} 
              whileHover={{ scale: 1.1, color: '#fff' }}
              onClick={() => {
                if (['home', 'list', 'downloads'].includes(item.id)) {
                  setActiveTab(item.id as any);
                }
              }}
              className={cn(
                "cursor-pointer transition-colors relative flex flex-col items-center gap-1", 
                activeTab === item.id ? "text-foreground" : "text-foreground/30"
              )}
            >
              {item.icon}
              {item.count !== undefined && item.count > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 text-black text-[8px] font-bold rounded-full flex items-center justify-center">
                  {item.count}
                </span>
              )}
            </motion.div>
          ))}
        </div>
        <div className="mt-auto pb-8 flex flex-col items-center gap-6">
          <motion.div 
            whileHover={{ scale: 1.1 }}
            onClick={() => setActiveProfileId(null)}
            className="group relative cursor-pointer"
          >
            <div className={cn(
              "w-10 h-10 rounded-full bg-gradient-to-br border border-white/20 shadow-lg overflow-hidden",
              activeProfile?.color
            )}>
              <img src={activeProfile?.avatarUrl} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="absolute left-full ml-4 px-3 py-1.5 bg-white text-black text-[8px] font-black uppercase tracking-widest rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-all whitespace-nowrap z-50">
              Switch Profile
            </div>
          </motion.div>
        </div>
      </nav>

      {/* Bottom Navigation (Mobile) */}
      <nav className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] glass-sidebar h-16 rounded-full px-6 flex items-center justify-between z-[100] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
        {[
          { id: 'home', icon: <Search className="w-5 h-5" /> },
          { id: 'list', icon: <Plus className="w-5 h-5" />, count: myList.length },
          { id: 'downloads', icon: <Download className="w-5 h-5" />, count: downloadTasks.length },
          { id: 'settings', icon: <Settings className="w-5 h-5" /> },
          { id: 'profile', icon: (
            <div className={cn(
              "w-6 h-6 rounded-full border border-white/20 overflow-hidden",
              activeProfile?.color
            )}>
              <img src={activeProfile?.avatarUrl} alt="" className="w-full h-full object-cover" />
            </div>
          )},
        ].map((item, i) => (
          <motion.div 
            key={i} 
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              if (item.id === 'profile') {
                setActiveProfileId(null);
              } else if (['home', 'list', 'downloads'].includes(item.id)) {
                setActiveTab(item.id as any);
              }
            }}
            className={cn(
              "relative p-2", 
              activeTab === item.id ? "text-yellow-500" : "text-white/30"
            )}
          >
            {item.icon}
            {item.count !== undefined && item.count > 0 && (
              <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-yellow-500 text-black text-[7px] font-bold rounded-full flex items-center justify-center">
                {item.count}
              </span>
            )}
          </motion.div>
        ))}
      </nav>

      {/* Main Content View */}
      <main className="flex-1 ml-0 md:ml-20 relative flex flex-col">
        {/* Artistic Background Gradients */}
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 right-0 w-[400px] md:w-[800px] h-[400px] md:h-[800px] bg-blue-900/10 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-red-900/10 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>

        {/* Global Header */}
        <header className={cn(
          "relative z-40 flex flex-col px-6 md:px-12 transition-all shrink-0",
          isScrolled ? "bg-background/60 backdrop-blur-2xl sticky top-0 py-4" : "py-6 md:py-8"
        )}>
          <div className="flex flex-col md:flex-row md:items-center justify-between w-full gap-6 md:gap-4">
            <div className="flex items-center justify-between md:justify-start md:space-x-12">
              <div 
                className="flex items-center space-x-3 md:space-x-4 cursor-pointer group" 
                onClick={() => {
                  setSearchQuery('');
                  setSelectedGenre('All');
                  setSelectedYear('All');
                  setMinRating(0);
                }}
              >
                <div className="w-10 h-10 md:w-12 md:h-12 relative transition-transform group-hover:scale-110">
                  <BeggarsLogo className="w-full h-full" />
                </div>
                <h1 className="text-xl md:text-2xl font-black tracking-tighter uppercase italic">Beggars Watch</h1>
              </div>
              <div className="hidden lg:flex space-x-8 text-[10px] font-black uppercase tracking-[0.3em] text-white/40">
                <span className={cn("cursor-pointer transition-colors hover:text-white", !isFiltering ? "text-white border-b-2 border-yellow-500 pb-1" : "")} onClick={() => setSearchQuery('')}>Home</span>
                <span className="hover:text-white cursor-pointer transition-colors">TV Shows</span>
                <span className="hover:text-white cursor-pointer transition-colors">Originals</span>
              </div>
              
              {/* Mobile Actions */}
              <div className="flex md:hidden items-center gap-3">
                <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center border border-foreground/10",
                    showFilters || isFiltering ? "bg-yellow-500 text-black border-yellow-500" : "bg-foreground/5 text-foreground/40"
                  )}
                >
                  <Plus className={cn("w-4 h-4 transition-transform", showFilters && "rotate-45")} />
                </button>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 w-full md:w-auto">
              <div className="flex-1 md:flex-none flex items-center bg-foreground/5 rounded-xl md:rounded-full px-4 md:px-5 py-2.5 space-x-3 border border-foreground/10 backdrop-blur-md focus-within:border-foreground/30 transition-all">
                <div className="w-4 h-4 flex items-center justify-center">
                  {isSearching ? (
                    <RefreshCw className="w-3 h-3 text-yellow-500 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4 text-foreground/20" />
                  )}
                </div>
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ask Beggars IMDb..." 
                  className="bg-transparent border-none text-[10px] font-black tracking-widest focus:outline-none flex-1 md:w-48 placeholder:text-foreground/10 uppercase text-foreground"
                />
                {searchQuery && (
                  <X className="w-3 h-3 text-foreground/40 cursor-pointer hover:text-foreground" onClick={() => setSearchQuery('')} />
                )}
              </div>
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className={cn(
                  "hidden md:flex w-10 h-10 rounded-full items-center justify-center border border-foreground/10 transition-colors",
                  showFilters || isFiltering ? "bg-yellow-500 text-black border-yellow-500" : "bg-foreground/5 text-foreground/40 hover:bg-foreground/10"
                )}
              >
                <Plus className={cn("w-5 h-5 transition-transform", showFilters && "rotate-45")} />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {(showFilters || isFiltering) && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-8 pb-4 flex flex-wrap items-center gap-8 border-t border-foreground/5 mt-8">
                  <div className="flex flex-col gap-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-foreground/20">Genre</span>
                    <select 
                      value={selectedGenre}
                      onChange={(e) => setSelectedGenre(e.target.value)}
                      className="bg-foreground/5 border border-foreground/10 rounded px-3 py-1.5 text-[10px] font-black uppercase tracking-wider outline-none focus:border-foreground/30 text-foreground"
                    >
                      {genres.map(g => <option key={g} value={g} className="bg-background text-foreground">{g}</option>)}
                    </select>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-foreground/20">Release Year</span>
                    <select 
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      className="bg-foreground/5 border border-foreground/10 rounded px-3 py-1.5 text-[10px] font-black uppercase tracking-wider outline-none focus:border-foreground/30 text-foreground"
                    >
                      {years.map(y => <option key={y} value={y} className="bg-background text-foreground">{y}</option>)}
                    </select>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-foreground/20">Min Rating ({minRating}+)</span>
                    <input 
                      type="range" 
                      min="0" 
                      max="10" 
                      step="0.1" 
                      value={minRating}
                      onChange={(e) => setMinRating(parseFloat(e.target.value))}
                      className="accent-yellow-500 w-32"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-foreground/20">Sort By</span>
                    <div className="flex bg-foreground/5 border border-foreground/10 rounded p-1">
                      {[
                        { label: 'Rating', value: 'rating' },
                        { label: 'Year', value: 'year' },
                        { label: 'Title', value: 'title' }
                      ].map(opt => (
                        <button
                          key={opt.value}
                          onClick={() => setSortBy(opt.value as any)}
                          className={cn(
                            "px-3 py-1 text-[9px] font-black uppercase tracking-widest rounded transition-all",
                            sortBy === opt.value ? "bg-foreground text-background" : "text-foreground/40 hover:text-foreground"
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedGenre('All');
                      setSelectedYear('All');
                      setMinRating(0);
                      setSortBy('rating');
                    }}
                    className="ml-auto text-[9px] font-black uppercase tracking-[0.2em] text-foreground/20 hover:text-red-500 transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Featured Hero Content */}
        {!isFiltering && featuredMovie && (
          <section className="relative z-10 min-h-[70vh] md:min-h-[85vh] flex flex-col justify-center px-6 md:px-12 pb-12 md:pb-24">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1 }}
              className="relative z-20"
            >
              <div className="flex flex-wrap items-center gap-3 md:gap-4 mb-4 md:mb-6">
                <span className="px-2 py-0.5 bg-yellow-500 text-black text-[9px] md:text-[10px] font-black rounded-sm">IMDb {featuredMovie.rating}</span>
                <span className="text-[9px] md:text-[10px] text-white/40 font-black tracking-[0.2em] md:tracking-[0.3em] uppercase">
                  {featuredMovie.genre.join(' / ')}
                </span>
                <span className="hidden sm:inline text-[9px] md:text-[10px] text-amber-400 font-bold tracking-[0.3em] uppercase border-b border-amber-400/30">Exclusive 4K HDR</span>
              </div>
              
              <h2 className="text-4xl md:text-6xl lg:text-8xl font-black uppercase tracking-tighter italic leading-none mb-6 md:mb-8 drop-shadow-2xl">
                {featuredMovie.title.split(':').map((part, i) => (
                  <span key={i} className={i === 1 ? "text-white/40 block text-2xl md:text-4xl lg:text-6xl" : "block"}>
                    {part.trim()}
                  </span>
                ))}
              </h2>

              <p className="max-w-xs md:max-w-md text-white/50 text-xs md:text-sm leading-relaxed mb-8 md:mb-10 font-medium line-clamp-3 md:line-clamp-none">
                {featuredMovie.description}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 md:gap-6">
                <button 
                  onClick={() => setPlayingMovie(featuredMovie)}
                  className="brutal-btn-white group text-xs md:text-sm h-12 md:h-14 px-8"
                >
                  <Play className="w-4 h-4 mr-3 fill-current group-hover:scale-110 transition-transform" />
                  Watch Experience
                </button>
                <button 
                  onClick={() => setSelectedMovie(featuredMovie)}
                  className="brutal-btn-outline group text-xs md:text-sm h-12 md:h-14 px-8"
                >
                  <Download className="w-4 h-4 mr-3 group-hover:translate-y-0.5 transition-transform" />
                  Download 4K
                </button>
              </div>
            </motion.div>

            {/* Background Image of Hero */}
            <div className="absolute inset-0 md:left-auto md:right-0 md:w-[70%] -z-10 overflow-hidden pointer-events-none">
              <img 
                src={featuredMovie.backdropUrl} 
                className="w-full h-full object-cover opacity-40 md:opacity-60 mix-blend-screen grayscale-[30%]"
                alt=""
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/60 md:via-[#050505]/40 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
            </div>
          </section>
        )}

        {/* Branded Hubs */}
        {!isFiltering && (
          <div className="relative z-20 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6 px-6 md:px-12 -mt-8 md:-mt-16 mb-16 md:mb-24">
            {[
              { name: 'Beggar Origin', color: 'bg-white/5', icon: '💎' },
              { name: 'Marvel', color: 'bg-red-900/10', icon: '⚡' },
              { name: 'Star Trek', color: 'bg-blue-900/10', icon: '🌌' },
              { name: 'Discovery', color: 'bg-green-900/10', icon: '🌿' },
              { name: 'Creative', color: 'bg-amber-900/10', icon: '🎭' },
            ].map((hub) => (
              <motion.div
                key={hub.name}
                whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.05)' }}
                className={cn(
                  "h-24 md:h-32 rounded-xl flex flex-col items-center justify-center border border-white/5 backdrop-blur-md cursor-pointer transition-all",
                  hub.color
                )}
              >
                <span className="text-2xl md:text-3xl mb-1 md:mb-2 grayscale group-hover:grayscale-0 transition-opacity">{hub.icon}</span>
                <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] text-white/40">{hub.name}</span>
              </motion.div>
            ))}
          </div>
        )}

        {/* Content Section */}
        <section className="relative z-20 px-6 md:px-12 pb-32 space-y-16 md:space-y-24">
          {activeTab === 'home' ? (
            isFiltering ? (
              <div className="space-y-8 md:space-y-12">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg md:text-xl font-black uppercase tracking-tighter italic">
                    Search Results <span className="text-white/20 font-light ml-2 md:ml-4 tracking-normal normal-case not-italic text-xs md:text-sm">{filteredMovies.length} found</span>
                  </h3>
                </div>
                
                {filteredMovies.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-8">
                    {filteredMovies.map((movie, index) => (
                      <MovieCard
                        key={movie.id}
                        movie={movie}
                        index={index}
                        onClick={() => setSelectedMovie(movie)}
                        progress={watchHistory[movie.id]}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="h-64 flex flex-col items-center justify-center text-white/20">
                    <Search className="w-10 h-10 md:w-12 md:h-12 mb-4 opacity-50" />
                    <p className="text-[10px] md:text-sm font-black uppercase tracking-[0.3em] text-center">No movies match your criteria</p>
                    <button 
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedGenre('All');
                        setSelectedYear('All');
                        setMinRating(0);
                      }}
                      className="mt-6 border-b border-white pb-1 text-[8px] md:text-[9px] font-black uppercase tracking-widest hover:text-white transition-colors"
                    >
                      Clear All Filters
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                {recentlyWatched.length > 0 && (
                  <MovieRow 
                    title="Continue Watching" 
                    movies={recentlyWatched.map(id => movies.find(m => m.id === id)).filter(Boolean) as Movie[]} 
                    onSelect={setSelectedMovie} 
                    watchHistory={watchHistory} 
                  />
                )}
                
                <MovieRow title="IMDb Trending Feed" movies={movies} onSelect={setSelectedMovie} watchHistory={watchHistory} />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 min-h-[400px] md:h-80">
                  <div className="relative rounded-2xl overflow-hidden border border-white/5 group bg-black/40 min-h-[220px]">
                    <img src="https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&q=80&w=1000" className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-1000" alt="" />
                    <div className="absolute inset-0 p-6 md:p-10 flex flex-col justify-center bg-gradient-to-t from-black via-transparent to-transparent">
                      <span className="text-yellow-500 text-[8px] md:text-[10px] font-black uppercase tracking-[0.4em] mb-2">Original Cinematic</span>
                      <h3 className="text-2xl md:text-3xl font-black italic uppercase tracking-tighter mb-4">Dark Knight<br className="hidden md:block" /> Collection</h3>
                      <button className="w-fit border-b border-white pb-1 text-[8px] md:text-[10px] font-black uppercase tracking-widest hover:text-white/60 transition-colors">View Saga</button>
                    </div>
                  </div>
                  <div className="relative rounded-2xl overflow-hidden border border-white/5 group bg-black/40 min-h-[220px]">
                    <img src="https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=1000" className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-1000" alt="" />
                    <div className="absolute inset-0 p-6 md:p-10 flex flex-col justify-center bg-gradient-to-t from-black via-transparent to-transparent">
                      <span className="text-indigo-400 text-[8px] md:text-[10px] font-black uppercase tracking-[0.4em] mb-2">Award Winning</span>
                      <h3 className="text-2xl md:text-3xl font-black italic uppercase tracking-tighter mb-4">The Sci-Fi<br className="hidden md:block" /> Omnibus</h3>
                      <button className="w-fit border-b border-white pb-1 text-[8px] md:text-[10px] font-black uppercase tracking-widest hover:text-white/60 transition-colors">Browse Genres</button>
                    </div>
                  </div>
                </div>

                <MovieRow title="Premium Exclusives" movies={[...movies].reverse()} onSelect={setSelectedMovie} watchHistory={watchHistory} />
                <MovieRow title="Critically Acclaimed" movies={movies.filter(m => m.rating > 8.5)} onSelect={setSelectedMovie} watchHistory={watchHistory} />
              </>
            )
          ) : activeTab === 'list' ? (
            <div className="space-y-8 md:space-y-12">
              <h3 className="text-lg md:text-xl font-black uppercase tracking-tighter italic">
                My Artistic List
                <span className="text-white/20 font-light ml-2 md:ml-4 tracking-normal normal-case not-italic text-xs md:text-sm">
                  {myList.length} items
                </span>
              </h3>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-8">
                {myList.map((movie, index) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    index={index}
                    onClick={() => setSelectedMovie(movie)}
                    progress={watchHistory[movie.id]}
                  />
                ))}
                {myList.length === 0 && (
                  <div className="col-span-full h-64 flex flex-col items-center justify-center text-white/20 border-2 border-dashed border-white/5 rounded-2xl">
                    <p className="text-xs md:text-sm font-black uppercase tracking-[0.3em]">Your list is empty</p>
                    <button 
                      onClick={() => setActiveTab('home')}
                      className="mt-6 border-b border-white pb-1 text-[9px] font-black uppercase tracking-widest hover:text-white transition-colors"
                    >
                      Browse Library
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === 'settings' ? (
            <div className="space-y-16">
              <h3 className="text-xl font-black uppercase tracking-tighter italic">
                Environment & Preferences
              </h3>

              <div className="max-w-2xl space-y-12">
                <div className="p-8 rounded-2xl border border-foreground/5 bg-foreground/5 backdrop-blur-md">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-lg font-black uppercase tracking-tight italic mb-2">Cinematic Theme</h4>
                      <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest">Toggle between light and dark atmospheres</p>
                    </div>
                    <div className="flex bg-background border border-foreground/10 rounded-full p-1 shadow-inner">
                      <button 
                        onClick={() => setTheme('light')}
                        className={cn(
                          "w-14 h-14 rounded-full flex items-center justify-center transition-all",
                          theme === 'light' ? "bg-foreground text-background shadow-lg" : "text-foreground/40 hover:text-foreground"
                        )}
                      >
                        <Sun className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => setTheme('dark')}
                        className={cn(
                          "w-14 h-14 rounded-full flex items-center justify-center transition-all",
                          theme === 'dark' ? "bg-foreground text-background shadow-lg" : "text-foreground/40 hover:text-foreground"
                        )}
                      >
                        <Moon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-8 rounded-2xl border border-foreground/5 bg-foreground/5 backdrop-blur-md space-y-8">
                  <div>
                    <h4 className="text-lg font-black uppercase tracking-tight italic mb-2">Playback Fidelity</h4>
                    <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest leading-loose">Default streaming and download quality settings for this profile.</p>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {['2160p (4K)', '1080p (HD)', '720p (SD)'].map((q, i) => (
                      <button key={q} className={cn(
                        "p-6 rounded-xl border flex flex-col items-center gap-3 transition-all",
                        i === 0 ? "border-foreground bg-foreground text-background" : "border-foreground/10 hover:border-foreground/40"
                      )}>
                        <Video className="w-5 h-5" />
                        <span className="text-[9px] font-black uppercase tracking-widest">{q}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-8 rounded-2xl border border-foreground/5 bg-foreground/5 backdrop-blur-md">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-lg font-black uppercase tracking-tight italic mb-2">Permissions & System</h4>
                      <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest leading-loose">Configure notification and storage access</p>
                    </div>
                    <div className="flex gap-4">
                      <button 
                        onClick={requestNotificationPermission}
                        disabled={notificationPermission === 'granted'}
                        className={cn(
                          "px-6 py-3 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all",
                          notificationPermission === 'granted' 
                            ? "bg-green-500/10 border-green-500 text-green-500 cursor-default"
                            : "bg-foreground text-background hover:scale-105 active:scale-95"
                        )}
                      >
                        {notificationPermission === 'granted' ? 'Notifications Active' : 'Enable Notifications'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-foreground/20">
                  <span>Version 1.2.0 (Stable)</span>
                  <button className="hover:text-red-500 transition-colors">Emergency System Reset</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-16">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black uppercase tracking-tighter italic">
                  Local Archive (Download Manager)
                  <span className="text-foreground/20 font-light ml-4 tracking-normal normal-case not-italic text-sm">
                    {downloadTasks.length} active tasks
                  </span>
                </h3>
                <div className="flex gap-4">
                  <div className="px-4 py-2 rounded bg-foreground/5 border border-foreground/10 text-[9px] font-black uppercase tracking-widest text-foreground/40">
                    Storage: 124 GB Free
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                {downloadTasks.map((task) => (
                  <motion.div 
                    key={task.movieId}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="group bg-white/5 border border-white/5 rounded-2xl p-6 flex items-center gap-8 hover:bg-white/[0.07] transition-colors"
                  >
                    <div className="w-24 h-32 rounded-lg overflow-hidden flex-shrink-0 relative">
                      <img src={task.moviePoster} alt={task.movieTitle} className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 transition-all" />
                      {watchHistory[task.movieId] > 0 && watchHistory[task.movieId] < 100 && task.status === 'completed' && (
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-yellow-500" style={{ width: `${watchHistory[task.movieId]}%` }} />
                      )}
                    </div>
                    
                    <div className="flex-grow space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-lg font-black uppercase tracking-tight italic mb-1">{task.movieTitle}</h4>
                          <div className="flex gap-3 text-[9px] font-black uppercase tracking-widest text-white/30">
                            <span className="text-yellow-500/60">{task.quality} MASTER EDITION</span>
                            <span>{task.size}</span>
                            {task.downloadedAt && <span>Saved {new Date(task.downloadedAt).toLocaleDateString()}</span>}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {task.status !== 'completed' && (
                            <button 
                              onClick={() => handleToggleDownloadStatus(task.movieId)}
                              className="p-3 rounded-full hover:bg-white/10 text-white/40 hover:text-white transition-colors"
                            >
                              {task.status === 'paused' ? <RefreshCw className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                            </button>
                          )}
                          <button 
                            onClick={() => handleDeleteDownload(task.movieId)}
                            className="p-3 rounded-full hover:bg-red-500/10 text-white/40 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                          <span className={cn(
                            task.status === 'completed' ? 'text-green-500' : 'text-white/40'
                          )}>
                            {task.status === 'completed' ? 'Sync Completed' : task.status === 'paused' ? 'Sync Paused' : 'Syncing with Server...'}
                          </span>
                          <span>{Math.floor(task.progress)}%</span>
                        </div>
                        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                          <motion.div 
                            className={cn(
                              "h-full transition-all duration-1000",
                              task.status === 'completed' ? 'bg-green-500' : 'bg-yellow-500'
                            )}
                            animate={{ width: `${task.progress}%` }}
                          />
                        </div>
                      </div>

                      {/* Watch Progress Indicator for Offline Playback */}
                      {task.status === 'completed' && watchHistory[task.movieId] > 0 && (
                        <div className="pt-2">
                          <div className="flex justify-between text-[8px] font-black uppercase tracking-[0.2em] mb-1.5 text-yellow-500/80">
                            <span>Offline Playback Progress</span>
                            <span>{Math.floor(watchHistory[task.movieId])}%</span>
                          </div>
                          <div className="h-0.5 bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                              className="h-full bg-yellow-500/60"
                              initial={{ width: 0 }}
                              animate={{ width: `${watchHistory[task.movieId]}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <button 
                      onClick={() => handlePlayOffline(task.movieId)}
                      className={cn(
                        "brutal-btn-outline px-8 h-12 flex items-center gap-3 transition-all",
                        task.status === 'completed' ? 'brutal-btn-white text-black' : 'opacity-30 pointer-events-none'
                      )}
                    >
                      <Play className={cn("w-4 h-4 fill-current", watchHistory[task.movieId] > 0 && "text-yellow-600")} />
                      {task.status === 'completed' 
                        ? (watchHistory[task.movieId] > 0 ? `Resume (${Math.floor(watchHistory[task.movieId])}%)` : 'Play Offline')
                        : 'Locked'}
                    </button>
                  </motion.div>
                ))}

                {downloadTasks.length === 0 && (
                  <div className="h-96 flex flex-col items-center justify-center text-white/20 border-2 border-dashed border-white/5 rounded-3xl">
                    <Download className="w-16 h-16 mb-6 opacity-20" />
                    <p className="text-lg font-black uppercase tracking-[0.4em]">No Offline Content</p>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/10 mt-2">Archive your favorite cinematic experiences</p>
                    <button 
                      onClick={() => setActiveTab('home')}
                      className="mt-10 brutal-btn-outline"
                    >
                      Visit Virtual Library
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Bottom Status Indicator */}
        <div className="hidden md:flex fixed bottom-6 right-10 z-40 items-center space-x-6 text-[9px] uppercase tracking-[0.4em] font-black pointer-events-none">
          <div className="flex items-center space-x-2 text-green-500">
            <motion.span 
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="block w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" 
            />
            <span>IMDb Sync Active</span>
          </div>
          <div className="h-4 w-px bg-white/20"></div>
          <div className="text-white/20">Fiber Connection - 1.2 Gbps</div>
        </div>
      </main>

      {/* Movie Details Modal */}
      <AnimatePresence>
        {selectedMovie && (
          <MovieDetailsModal 
            movie={selectedMovie} 
            onClose={() => setSelectedMovie(null)} 
            onAddToList={(movie) => {
              setMyList(prev => {
                const exists = prev.find(m => m.id === movie.id);
                if (exists) return prev.filter(m => m.id !== movie.id);
                return [...prev, movie];
              });
            }}
            onDownload={(movie, quality) => {
              setDownloadTasks(prev => {
                const exists = prev.find(m => m.movieId === movie.id);
                if (exists) return prev;
                const newTask: DownloadTask = {
                  movieId: movie.id,
                  movieTitle: movie.title,
                  moviePoster: movie.posterUrl,
                  quality: quality as 'SD' | 'HD' | '4K',
                  progress: 0,
                  status: 'downloading',
                  size: quality === '4K' ? '12.4 GB' : quality === 'HD' ? '4.2 GB' : '1.8 GB'
                };
                return [...prev, newTask];
              });
            }}
            onPlay={(movie) => {
              trackRecency(movie.id);
              setPlayingMovie(movie);
              setSelectedMovie(null);
            }}
            onPlayOffline={(movieId) => {
              const movie = movies.find(m => m.id === movieId);
              if (movie) {
                setPlayingMovie(movie);
                handlePlayOffline(movieId);
              }
            }}
            downloadStatus={downloadTasks.find(t => t.movieId === selectedMovie.id)?.status}
            downloadTask={downloadTasks.find(t => t.movieId === selectedMovie.id)}
            isInList={!!myList.find(m => m.id === selectedMovie.id)}
          />
        )}
      </AnimatePresence>

      {/* Cinematic Full Experience Player */}
      <AnimatePresence>
        {playingMovie && (
          <MoviePlayer 
            movie={playingMovie} 
            onClose={() => setPlayingMovie(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function MoviePlayer({ movie, onClose }: { movie: Movie, onClose: () => void }) {
  const [isReady, setIsReady] = useState(false);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [resolution, setResolution] = useState('4K Ultra HD');
  const [showSettings, setShowSettings] = useState(false);

  const resolutions = ['4K Ultra HD', '1440p Pro', '1080p Crystal', '720p Mobile'];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black flex flex-col"
    >
      <div className="absolute top-0 left-0 right-0 p-8 flex items-center justify-between z-10 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center gap-6">
          <button 
            onClick={onClose}
            className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="w-6 h-6 rotate-180" />
          </button>
          <div>
            <h2 className="text-xl font-black uppercase tracking-widest italic">{movie.title}</h2>
            <p className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">{resolution} • Dolby Atmos • Streaming from Cinematic Server</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-4 py-2 rounded-sm border border-yellow-500/20 bg-yellow-500/10 text-yellow-500 text-[10px] font-black uppercase tracking-widest animate-pulse">
            LIVE MASTER STREAM
          </div>
        </div>
      </div>

      <div className="flex-1 relative group">
        {!isReady && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background z-10">
            <RefreshCw className="w-12 h-12 text-yellow-500 animate-spin mb-6" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground/20 italic">Authenticating IMDb Master Stream...</p>
          </div>
        )}
        
        <iframe
          src={`https://www.youtube.com/embed/${movie.trailerUrl}?autoplay=1&controls=1&rel=0&modestbranding=1&showinfo=0&iv_load_policy=3${isMuted ? '&mute=1' : ''}`}
          className="w-full h-full border-none shadow-[0_0_100px_rgba(0,0,0,1)] z-0"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          onLoad={() => setIsReady(true)}
        />
      </div>

      <div className="p-4 md:p-8 bg-background border-t border-foreground/10 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-0">
        <div className="flex items-center justify-around w-full md:w-auto md:gap-12">
          <div className="flex flex-col gap-1 text-foreground">
            <span className="text-[8px] md:text-[9px] font-black text-foreground/20 uppercase tracking-widest text-center md:text-left">Audio</span>
            <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-wider">{movie.audio?.[0] || 'English'}</span>
          </div>
          <div className="flex flex-col gap-1 text-foreground">
            <span className="text-[8px] md:text-[9px] font-black text-foreground/20 uppercase tracking-widest text-center md:text-left">Subtitles</span>
            <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-wider">{movie.subtitles?.[0] || 'Off'}</span>
          </div>
        </div>
        <div className="flex items-center justify-between w-full md:w-auto md:gap-10">
          <div className="flex items-center gap-4 group/vol flex-1 md:flex-none">
            <button onClick={() => setIsMuted(!isMuted)} className="p-2">
              {isMuted || volume === 0 ? (
                <VolumeX className="w-5 h-5 text-red-500" />
              ) : volume < 50 ? (
                <Volume1 className="w-5 h-5 text-foreground/40 hover:text-foreground transition-colors" />
              ) : (
                <Volume2 className="w-5 h-5 text-foreground/40 hover:text-foreground transition-colors" />
              )}
            </button>
            <div className="flex-1 md:w-32 h-1 bg-foreground/10 rounded-full relative cursor-pointer overflow-hidden group-hover/vol:h-1.5 transition-all">
              <input 
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseInt(e.target.value));
                  if (parseInt(e.target.value) > 0) setIsMuted(false);
                }}
                className="absolute inset-0 opacity-0 cursor-pointer z-10"
              />
              <div 
                className={cn(
                  "absolute top-0 left-0 bottom-0 transition-all",
                  isMuted ? "bg-red-500/20" : "bg-yellow-500"
                )}
                style={{ width: `${isMuted ? 0 : volume}%` }}
              />
            </div>
          </div>
          
          <div className="relative ml-4 md:ml-0">
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full border transition-all h-10",
                showSettings ? "bg-foreground text-background border-foreground" : "border-foreground/10 text-foreground/40 hover:text-foreground hover:bg-foreground/5"
              )}
            >
              <Settings className={cn("w-4 h-4", showSettings && "animate-spin-slow")} />
              <span className="text-[9px] font-black uppercase tracking-widest">{resolution.split(' ')[0]}</span>
            </button>

            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute bottom-full right-0 mb-4 w-48 bg-background border border-foreground/10 rounded-2xl p-4 shadow-2xl backdrop-blur-xl z-[210]"
                >
                  <p className="text-[8px] font-black uppercase tracking-widest text-foreground/20 mb-4 px-2">Streaming Quality</p>
                  <div className="space-y-1">
                    {resolutions.map(res => (
                      <button
                        key={res}
                        onClick={() => {
                          setResolution(res);
                          setShowSettings(false);
                        }}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                          resolution === res ? "bg-yellow-500 text-black" : "text-foreground/40 hover:bg-foreground/5 hover:text-foreground"
                        )}
                      >
                        {res}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function MovieCard({ 
  movie, 
  index, 
  onClick, 
  progress,
  className
}: { 
  movie: Movie; 
  index: number; 
  onClick: () => void; 
  progress?: number;
  className?: string;
  key?: string | number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05 }}
      onClick={onClick}
      className={cn(
        "aspect-[4/5] relative rounded-lg overflow-hidden cursor-pointer group bg-white/5 border border-white/5",
        className
      )}
    >
      <img 
        src={movie.posterUrl} 
        alt={movie.title}
        className="w-full h-full object-cover grayscale-[40%] group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />
      
      {/* Watch Progress Indicator */}
      {progress !== undefined && progress > 0 && progress < 100 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 z-10">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]"
          />
        </div>
      )}

      <div className="absolute bottom-4 left-4 right-4">
        <p className="text-[9px] font-black text-yellow-500 uppercase tracking-widest mb-1">IMDb {movie.rating}</p>
        <h4 className="text-xs font-black uppercase tracking-tight truncate mb-2">{movie.title}</h4>
        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300">
          <Play className="w-2.5 h-2.5 fill-current" />
          <span className="text-[8px] font-black uppercase tracking-widest">
            {progress && progress > 0 ? `Resume (${progress}%)` : 'Watch Preview'}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

function MovieRow({ title, movies, onSelect, watchHistory }: { title: string, movies: Movie[], onSelect: (m: Movie) => void, watchHistory: Record<string, number> }) {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-[10px] font-black uppercase tracking-[0.5em] text-white/40 italic">{title}</h3>
        <div className="flex gap-4">
          <button 
            onClick={() => scroll('left')}
            className="w-10 h-10 rounded-full border border-white/5 flex items-center justify-center hover:bg-white/5 transition-colors"
          >
            <ChevronRight className="w-4 h-4 rotate-180" />
          </button>
          <button 
            onClick={() => scroll('right')}
            className="w-10 h-10 rounded-full border border-white/5 flex items-center justify-center hover:bg-white/5 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div 
        ref={rowRef}
        className="flex gap-6 overflow-x-auto scrollbar-hide pb-2"
      >
        {movies.map((movie, index) => (
          <MovieCard 
            key={`${movie.id}-${index}`}
            movie={movie}
            index={index}
            onClick={() => onSelect(movie)}
            progress={watchHistory[movie.id]}
            className="flex-none w-40 md:w-56"
          />
        ))}
      </div>
    </div>
  );
}

function MovieDetailsModal({ 
  movie, 
  onClose,
  onAddToList,
  onDownload,
  onPlay,
  onPlayOffline,
  isInList,
  downloadStatus,
  downloadTask
}: { 
  movie: Movie; 
  onClose: () => void;
  onAddToList: (movie: Movie) => void;
  onDownload: (movie: Movie, quality: string) => void;
  onPlay: (movie: Movie) => void;
  onPlayOffline: (movieId: string) => void;
  isInList: boolean;
  downloadStatus?: DownloadStatus;
  downloadTask?: DownloadTask;
}) {
  const [isPlayingTrailer, setIsPlayingTrailer] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState<'SD' | 'HD' | '4K'>('4K');
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [expandedCastIndex, setExpandedCastIndex] = useState<number | null>(null);

  const handleDownloadClick = () => {
    if (downloadStatus) return;
    setShowQualityMenu(false);
    onDownload(movie, selectedQuality);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center md:p-8 overflow-hidden"
    >
      <div className="absolute inset-0 bg-background/98" onClick={onClose} />
      
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 40 }}
        className="relative w-full max-w-7xl h-full md:max-h-[90vh] bg-background overflow-hidden flex flex-col lg:flex-row border-0 md:border md:border-foreground/10 lg:rounded-2xl"
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 md:top-8 md:right-8 z-50 w-10 h-10 md:w-12 md:h-12 rounded-full bg-foreground/5 md:bg-foreground/5 hover:bg-foreground/10 flex items-center justify-center transition-colors border border-foreground/10 backdrop-blur-xl"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Visual Section */}
        <div className="w-full lg:w-[50%] relative h-[35vh] sm:h-[45vh] lg:h-auto overflow-hidden bg-black shrink-0">
          <AnimatePresence mode="wait">
            {isPlayingTrailer && movie.trailerUrl ? (
              <motion.div 
                key="trailer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20"
              >
                <iframe
                  src={`https://www.youtube.com/embed/${movie.trailerUrl}?autoplay=1&mute=0&controls=0&rel=0&modestbranding=1`}
                  className="w-full h-full pointer-events-auto"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                <button 
                  onClick={() => setIsPlayingTrailer(false)}
                  className="absolute bottom-6 left-6 px-4 py-2 bg-black/60 backdrop-blur-md border border-white/20 rounded text-[9px] font-black uppercase tracking-widest hover:bg-black/80 transition-colors z-30"
                >
                  Close Preview
                </button>
              </motion.div>
            ) : (
              <motion.div 
                key="poster"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full h-full relative"
              >
                <img 
                  src={movie.backdropUrl} 
                  alt={movie.title}
                  className="w-full h-full object-cover grayscale-[20%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-background" />
                
                <div className="absolute top-10 left-10">
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2 py-0.5 bg-yellow-500 text-black text-[9px] font-black uppercase tracking-[0.2em] rounded-sm shadow-xl">IMDb {movie.rating}</span>
                    {movie.video?.map(v => (
                      <span 
                        key={v}
                        className={cn(
                          "px-2 py-0.5 backdrop-blur-md text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-sm border border-white/10",
                          v === 'HDR10+' ? "bg-orange-500 border-orange-500 shadow-xl" : "bg-white/10"
                        )}
                      >
                        {v}
                      </span>
                    ))}
                    {movie.audio?.includes('Dolby Atmos') && (
                      <span className="px-2 py-0.5 bg-blue-500 text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-sm shadow-xl">Dolby Atmos</span>
                    )}
                  </div>
                </div>

                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="absolute inset-0 flex items-center justify-center p-12"
                >
                  <button 
                    onClick={() => onPlay(movie)}
                    className="w-24 h-24 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 transition-transform shadow-[0_0_80px_rgba(255,255,255,0.1)] group"
                  >
                    <Play className="w-8 h-8 fill-current translate-x-1 group-hover:scale-110 transition-transform" />
                  </button>
                  <button 
                    onClick={() => setIsPlayingTrailer(true)}
                    className="absolute bottom-12 px-6 h-12 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3 hover:bg-white hover:text-black transition-all"
                  >
                    <Search className="w-4 h-4" /> Quick Preview
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Text Section */}
        <div className="flex-1 p-6 sm:p-10 lg:p-20 overflow-y-auto bg-background">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <span className="text-yellow-500 text-[8px] md:text-[10px] font-black uppercase tracking-[0.5em] mb-4 block italic">Cinematic Preview</span>
            <h2 className="text-3xl sm:text-5xl lg:text-8xl font-black mb-6 md:mb-8 tracking-tighter uppercase italic leading-[0.9] md:leading-[0.85] text-gradient">{movie.title}</h2>
            
            <div className="flex flex-wrap items-center gap-4 md:gap-6 text-[8px] md:text-[10px] font-black uppercase tracking-[0.3em] text-white/30 mb-8 md:mb-12">
               <span className="text-white ring-1 ring-white/10 px-2 py-1 italic">{movie.year} Edition</span>
               <span className="flex items-center gap-2"><Clock className="w-4 h-4" /> {movie.duration}</span>
               {movie.subtitles && movie.subtitles.length > 0 && (
                 <span className="flex items-center gap-2"><MessageSquare className="w-4 h-4" /> {movie.subtitles[0]}</span>
               )}
               <div className="flex flex-wrap gap-x-4 gap-y-2">
                {movie.genre.map(g => (
                  <span key={g} className="hover:text-white transition-colors cursor-default">{g}</span>
                ))}
              </div>
            </div>

            <p className="text-sm md:text-xl text-white/50 leading-relaxed mb-10 md:mb-16 font-medium italic">
              "{movie.description}"
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 md:gap-12 pt-10 md:pt-12 border-t border-white/5">
              <div>
                <h4 className="text-[10px] uppercase tracking-[0.4em] text-white/20 font-black mb-4">Master Distribution</h4>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded border border-foreground/5 flex items-center justify-center grayscale text-[10px] font-black">N</div>
                  <div className="w-8 h-8 rounded border border-foreground/5 flex items-center justify-center grayscale text-[10px] font-black italic">A</div>
                  <div className="w-8 h-8 rounded border border-foreground/5 flex items-center justify-center grayscale text-[10px] font-black">D+</div>
                </div>
              </div>
              
              <div className="flex flex-col gap-4">
                <div className="relative">
                  <button 
                    onClick={() => {
                      if (downloadStatus === 'completed') {
                        onPlayOffline(movie.id);
                      } else if (!downloadStatus) {
                        setShowQualityMenu(!showQualityMenu);
                      }
                    }}
                    className={cn(
                      "relative brutal-btn-white w-full justify-center overflow-hidden h-14",
                      downloadStatus === 'completed' && "bg-green-500 border-green-500 text-black shadow-none ring-0 h-16 text-lg"
                    )}
                  >
                    {downloadStatus === 'downloading' || downloadStatus === 'paused' ? (
                      <>
                        <motion.div 
                          className="absolute inset-0 bg-yellow-500" 
                          animate={{ width: `${downloadTask?.progress || 0}%` }}
                        />
                        <span className="relative z-10 flex items-center gap-2 text-black">
                          {downloadStatus === 'paused' ? <Pause className="w-4 h-4" /> : <Download className="w-4 h-4 animate-bounce" />}
                          {downloadStatus === 'paused' ? 'Paused' : 'Downloading'} {Math.floor(downloadTask?.progress || 0)}%
                        </span>
                      </>
                    ) : downloadStatus === 'completed' ? (
                      <>
                        <Check className="w-4 h-4 mr-3" />
                        Watch Offline
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 mr-3" />
                        Download {selectedQuality}
                        <ChevronDown className="w-4 h-4 ml-2 opacity-50" />
                      </>
                    )}
                  </button>

                  <AnimatePresence>
                    {showQualityMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute bottom-full left-0 right-0 mb-2 bg-[#121212] border border-white/10 rounded overflow-hidden z-[60] shadow-2xl"
                      >
                        {(['SD', 'HD', '4K'] as const).map(q => (
                          <button
                            key={q}
                            onClick={() => {
                              setSelectedQuality(q);
                              handleDownloadClick();
                            }}
                            className={cn(
                              "w-full px-6 py-4 text-[10px] font-black uppercase tracking-widest text-left hover:bg-white/10 transition-colors flex justify-between items-center border-b border-white/5 last:border-0",
                              selectedQuality === q && "text-yellow-500"
                            )}
                          >
                            <span className="flex items-center gap-3">
                              {q} Quality {selectedQuality === q && <Check className="w-3 h-3 text-yellow-500" />}
                            </span>
                            <span className="text-white/20">{q === '4K' ? '12.4 GB' : q === 'HD' ? '4.2 GB' : '1.8 GB'}</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                <button 
                  onClick={() => onAddToList(movie)}
                  className="brutal-btn-outline w-full justify-center h-14"
                >
                  <Plus className={cn("w-4 h-4 mr-3 transition-transform", isInList && "rotate-45")} />
                  {isInList ? 'Remove from List' : 'Add to Collection'}
                </button>
              </div>
            </div>
            
            <div className="mt-16">
               <h4 className="text-[10px] uppercase tracking-[0.4em] text-white/20 font-black mb-8">Featured Cast & Crew</h4>
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-x-12 gap-y-8">
                {movie.cast.map((member, i) => (
                  <div key={i} className="flex flex-col gap-4">
                    <div 
                      onClick={() => setExpandedCastIndex(expandedCastIndex === i ? null : i)}
                      className="flex items-center gap-4 group cursor-pointer"
                    >
                      <div className="w-16 h-16 rounded-full overflow-hidden border border-white/10 group-hover:border-yellow-500 transition-colors flex-shrink-0">
                        <img src={member.imageUrl} alt={member.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                      </div>
                      <div>
                        <p className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                          {member.name}
                        </p>
                        <p className="text-[9px] font-bold text-white/20 uppercase tracking-[0.2em] mb-2">{member.role}</p>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedCastIndex(expandedCastIndex === i ? null : i);
                          }}
                          className="text-[8px] font-black uppercase tracking-[0.2em] text-yellow-500/60 hover:text-yellow-500 flex items-center gap-1 transition-colors"
                        >
                          {expandedCastIndex === i ? 'View Less' : 'View More'}
                          <motion.span animate={{ rotate: expandedCastIndex === i ? 180 : 0 }}>
                            <ChevronDown className="w-2.5 h-2.5" />
                          </motion.span>
                        </button>
                      </div>
                    </div>
                    
                    <AnimatePresence>
                      {expandedCastIndex === i && member.bio && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <p className="text-[11px] text-white/40 leading-relaxed italic border-l border-yellow-500/30 pl-4 py-2">
                            {member.bio}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
               </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
