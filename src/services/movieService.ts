import { GoogleGenAI, Type } from "@google/genai";
import { Movie } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function fetchMoviesAction(): Promise<Movie[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Generate a list of 12 popular movies (top trending or all-time classics). Ensure high-quality descriptions and details.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              rating: { type: Type.NUMBER },
              year: { type: Type.NUMBER },
              duration: { type: Type.STRING },
              genre: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              backdropUrl: { type: Type.STRING },
              posterUrl: { type: Type.STRING },
              trailerUrl: { type: Type.STRING, description: "A YouTube video ID for the trailer" },
              subtitles: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              audio: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              video: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              cast: { 
                type: Type.ARRAY,
                items: { 
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    role: { type: Type.STRING },
                    imageUrl: { type: Type.STRING },
                    bio: { type: Type.STRING, description: "A brief, 2-sentence professional bio of the actor" }
                  },
                  required: ["name", "role", "imageUrl", "bio"]
                }
              }
            },
            required: ["id", "title", "description", "rating", "year", "duration", "genre", "backdropUrl", "posterUrl", "cast"]
          }
        }
      }
    });

    const movies = JSON.parse(response.text);
    return movies;
  } catch (error) {
    console.error("Error fetching movies from Gemini:", error);
    return SEED_MOVIES;
  }
}

export async function searchMoviesAction(query: string): Promise<Movie[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Find real movies related to the query: "${query}". Return at least 5 detailed movie objects. Ensure they are actual released movies.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              rating: { type: Type.NUMBER },
              year: { type: Type.NUMBER },
              duration: { type: Type.STRING },
              genre: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              backdropUrl: { type: Type.STRING },
              posterUrl: { type: Type.STRING },
              trailerUrl: { type: Type.STRING, description: "A YouTube video ID for the trailer" },
              subtitles: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              audio: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              video: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              cast: { 
                type: Type.ARRAY,
                items: { 
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    role: { type: Type.STRING },
                    imageUrl: { type: Type.STRING },
                    bio: { type: Type.STRING }
                  },
                  required: ["name", "role", "imageUrl", "bio"]
                }
              }
            },
            required: ["id", "title", "description", "rating", "year", "duration", "genre", "backdropUrl", "posterUrl", "cast"]
          }
        }
      }
    });

    const movies = JSON.parse(response.text);
    return movies;
  } catch (error) {
    console.error("Error searching movies from Gemini:", error);
    return [];
  }
}

// Fallback seed data if API fails or for immediate display
export const SEED_MOVIES: Movie[] = [
  {
    id: "1",
    title: "Interstellar",
    description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    rating: 8.7,
    year: 2014,
    duration: "2h 49m",
    genre: ["Sci-Fi", "Drama", "Adventure"],
    backdropUrl: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&q=80&w=2000",
    posterUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=1000",
    trailerUrl: "zSWdZVtXT7E",
    subtitles: ["English", "Spanish", "French", "Japanese"],
    audio: ["Dolby Atmos", "DTS:X", "English 5.1"],
    video: ["HDR10+", "4K Ultra HD", "Dolby Vision"],
    cast: [
      { 
        name: "Matthew McConaughey", 
        role: "Cooper", 
        imageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
        bio: "An Academy Award-winning actor known for his intense performances and charismatic presence. His role in Interstellar solidified his status as a dramatic powerhouse."
      },
      { 
        name: "Anne Hathaway", 
        role: "Brand", 
        imageUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
        bio: "A versatile actress celebrated for her range across genres. Her portrayal of the determined scientist Brand showcased her emotional depth in complex sci-fi settings."
      },
      { 
        name: "Jessica Chastain", 
        role: "Murph", 
        imageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200",
        bio: "Known for her meticulous preparation and impactful roles. As Murph, she brought the heart and human connection that anchored the cosmic scale of the story."
      }
    ]
  },
  {
    id: "2",
    title: "The Dark Knight",
    description: "When the menace known as the Joker emerges from his mysterious past, he wreaks havoc and chaos on the people of Gotham.",
    rating: 9.0,
    year: 2008,
    duration: "2h 32m",
    genre: ["Action", "Crime", "Drama"],
    backdropUrl: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&q=80&w=2000",
    posterUrl: "https://images.unsplash.com/photo-1509248961158-e54f6934749c?auto=format&fit=crop&q=80&w=1000",
    trailerUrl: "mqqft2x_Aa4",
    subtitles: ["English", "German", "Italian"],
    audio: ["Dolby Atmos", "English 5.1"],
    video: ["HDR10+", "4K Ultra HD"],
    cast: [
      { 
        name: "Christian Bale", 
        role: "Bruce Wayne", 
        imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
        bio: "Famous for his physical transformations and intense dedication. His Bruce Wayne redefined Batman for a modern, darker cinematic era."
      },
      { 
        name: "Heath Ledger", 
        role: "Joker", 
        imageUrl: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?auto=format&fit=crop&q=80&w=200",
        bio: "Posthumously awarded an Oscar, Ledger delivered what is widely considered the greatest villain performance in the history of superhero cinema."
      },
      { 
        name: "Aaron Eckhart", 
        role: "Harvey Dent", 
        imageUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200",
        bio: "An actor skilled at portraying both nobility and tragic falls. His transformation into Two-Face remains a standout moment in the trilogy."
      }
    ]
  },
  {
    id: "3",
    title: "Dune: Part Two",
    description: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.",
    rating: 8.8,
    year: 2024,
    duration: "2h 46m",
    genre: ["Sci-Fi", "Action", "Adventure"],
    backdropUrl: "https://images.unsplash.com/photo-1506466010722-395aa2bef877?auto=format&fit=crop&q=80&w=2000",
    posterUrl: "https://images.unsplash.com/photo-1618519764620-7403abdbdb94?auto=format&fit=crop&q=80&w=1000",
    trailerUrl: "Way9Dexny3w",
    subtitles: ["English", "Arabic", "Chinese"],
    audio: ["Dolby Atmos", "DTS:X", "6-Channel Audio"],
    video: ["HDR10+", "4K Ultra HD", "Dolby Vision"],
    cast: [
      { 
        name: "Timothée Chalamet", 
        role: "Paul Atreides", 
        imageUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200",
        bio: "One of the most promising talents of his generation, Chalamet brings a unique blend of vulnerability and burgeoning power to the role of Paul Atreides."
      },
      { 
        name: "Zendaya", 
        role: "Chani", 
        imageUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
        bio: "A cultural icon and talented actress, Zendaya's Chani becomes the emotional North Star for the second chapter of the Dune saga."
      },
      { 
        name: "Rebecca Ferguson", 
        role: "Lady Jessica", 
        imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
        bio: "Praised for her commanding screen presence, Ferguson portrays the complex Bene Gesserit mother with terrifying precision and grace."
      }
    ]
  }
];
