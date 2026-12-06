"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Play, ExternalLink } from "lucide-react";
import Image from "next/image";

interface Track {
  id: string;
  title: string;
  artist: string;
  albumArt: string;
  spotifyUrl: string;
  previewUrl?: string;
}

const SpotifyIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z" />
  </svg>
);

export default function RecentActivitySection() {
  const [spotifySubTab, setSpotifySubTab] = useState<"recently" | "top">("top");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isSpotifyLoading, setIsSpotifyLoading] = useState(true);
  const [spotifyConfigured, setSpotifyConfigured] = useState(false);
  const [spotifyAuthenticated, setSpotifyAuthenticated] = useState(false);
  const [spotifyError, setSpotifyError] = useState<string | null>(null);

  const spotifyCardColors = [
    "bg-[#8B1538]",
    "bg-[#8B1538]",
    "bg-[#2a2a2a]",
    "bg-[#2a2a2a]",
  ];

  useEffect(() => {
    const checkSpotifyStatus = async () => {
      try {
        const response = await fetch("/api/spotify/status");
        const data = await response.json();
        setSpotifyConfigured(data.configured);
        setSpotifyAuthenticated(data.authenticated);
      } catch {
        setSpotifyConfigured(false);
        setSpotifyAuthenticated(false);
      } finally {
        setIsSpotifyLoading(false);
      }
    };
    checkSpotifyStatus();
  }, []);

  useEffect(() => {
    if (!spotifyAuthenticated) {
      setTracks([]);
      return;
    }

    const fetchTracks = async () => {
      setIsSpotifyLoading(true);
      setSpotifyError(null);

      try {
        const endpoint =
          spotifySubTab === "recently"
            ? "/api/spotify/tracks/recent"
            : "/api/spotify/tracks/top";

        const response = await fetch(endpoint);
        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401) {
            setSpotifyAuthenticated(false);
            setSpotifyError("Please reconnect your Spotify account.");
          } else {
            setSpotifyError(data.error || "Failed to fetch tracks");
          }
          setTracks([]);
          return;
        }

        setTracks(data.tracks || []);
      } catch {
        setSpotifyError("Failed to load tracks. Please try again.");
        setTracks([]);
      } finally {
        setIsSpotifyLoading(false);
      }
    };

    fetchTracks();
  }, [spotifyAuthenticated, spotifySubTab]);

  const handleConnectSpotify = async () => {
    try {
      const response = await fetch("/api/spotify/auth");
      const data = await response.json();

      if (data.authUrl) {
        window.location.href = data.authUrl;
      } else {
        setSpotifyError(data.error || "Failed to initiate Spotify connection.");
      }
    } catch {
      setSpotifyError("Failed to connect to Spotify. Please try again.");
    }
  };

  const featuredTrack = tracks[0];
  const listTracks = tracks.slice(1, 5);

  return (
    <section className="mx-auto max-w-[1100px] px-4 pb-16 sm:px-8 sm:pb-24 md:px-12 lg:px-20 xl:px-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:justify-between">
          <h2 className="font-serif text-xl font-bold text-[#1a1a1a] sm:text-2xl md:text-3xl">
            Life in Motion
          </h2>
          <div
            className="flex h-9 w-9 items-center justify-center self-start rounded-full bg-[#1DB954] text-white sm:h-10 sm:w-10 sm:self-auto"
            aria-label="Spotify"
          >
            <SpotifyIcon />
          </div>
        </div>

        {isSpotifyLoading ? (
          <div className="flex items-center justify-center rounded-2xl border border-[#E5E5E5] bg-white p-8 sm:p-12">
            <div className="text-center">
              <div
                className="mb-4 inline-block h-6 w-6 animate-spin rounded-full border-4 border-[#1DB954] border-t-transparent sm:h-8 sm:w-8"
              ></div>
              <p className="text-sm text-gray-600 sm:text-base">Loading...</p>
            </div>
          </div>
        ) : !spotifyConfigured ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5E5E5] bg-white p-6 text-center sm:p-8 md:p-12">
            <SpotifyIcon />
            <h3 className="mb-2 mt-4 font-serif text-lg font-bold text-[#1a1a1a] sm:text-xl">
              Spotify Not Configured
            </h3>
            <p className="text-sm text-gray-600 sm:text-base">
              Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to your .env file.
            </p>
          </div>
        ) : !spotifyAuthenticated ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5E5E5] bg-white p-6 text-center sm:p-8 md:p-12">
            <SpotifyIcon />
            <h3 className="mb-2 mt-4 font-serif text-lg font-bold text-[#1a1a1a] sm:text-xl">
              Connect Your Spotify Account
            </h3>
            <p className="mb-6 text-sm text-gray-600 sm:text-base">
              Connect once to get your refresh token, then add it to .env so
              your tracks appear for all visitors.
            </p>
            <button
              onClick={handleConnectSpotify}
              className="rounded-full bg-[#1DB954] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#1ed760] sm:px-6 sm:py-3"
            >
              Connect with Spotify
            </button>
            {spotifyError && (
              <p className="mt-4 text-xs text-red-600 sm:text-sm">
                {spotifyError}
              </p>
            )}
          </div>
        ) : spotifyError ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5E5E5] bg-white p-6 text-center sm:p-8 md:p-12">
            <p className="mb-4 text-sm text-red-600 sm:text-base">
              {spotifyError}
            </p>
            <button
              onClick={handleConnectSpotify}
              className="rounded-full bg-[#1DB954] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#1ed760] sm:px-6 sm:py-3"
            >
              Reconnect Spotify
            </button>
          </div>
        ) : tracks.length === 0 ? (
          <div className="flex items-center justify-center rounded-2xl border border-[#E5E5E5] bg-white p-8 sm:p-12">
            <p className="text-sm text-gray-600 sm:text-base">
              No tracks found.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-6 flex gap-2">
              <button
                onClick={() => setSpotifySubTab("top")}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all sm:px-4 sm:py-2 sm:text-sm ${
                  spotifySubTab === "top"
                    ? "bg-gray-200 text-[#1a1a1a]"
                    : "text-gray-600 hover:text-[#1a1a1a]"
                }`}
              >
                Top Tracks
              </button>
              <button
                onClick={() => setSpotifySubTab("recently")}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all sm:px-4 sm:py-2 sm:text-sm ${
                  spotifySubTab === "recently"
                    ? "bg-gray-200 text-[#1a1a1a]"
                    : "text-gray-600 hover:text-[#1a1a1a]"
                }`}
              >
                Recently Played
              </button>
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {featuredTrack && (
                <motion.div
                  key="spotify-featured"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="group relative overflow-hidden rounded-2xl bg-[#1DB954] p-4 sm:p-6 lg:col-span-2"
                >
                  <div className="absolute right-3 top-3 z-10 text-white opacity-90 sm:right-4 sm:top-4">
                    <SpotifyIcon />
                  </div>
                  <div className="flex flex-col items-center text-center">
                    <div className="relative mb-3 h-32 w-32 overflow-hidden rounded-lg bg-gray-800 sm:mb-4 sm:h-48 sm:w-48">
                      <Image
                        src={featuredTrack.albumArt}
                        alt={`${featuredTrack.title} by ${featuredTrack.artist}`}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                    <h3 className="mb-2 text-lg font-bold text-white sm:text-xl md:text-2xl lg:text-3xl">
                      {featuredTrack.title}
                    </h3>
                    <p className="mb-3 text-sm text-white/90 sm:mb-4 sm:text-base md:text-lg">
                      {featuredTrack.artist}
                    </p>
                    <div className="flex items-center gap-3">
                      <a
                        href={featuredTrack.spotifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white transition-all hover:bg-white/20 sm:px-4 sm:py-2 sm:text-sm"
                      >
                        <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4" />
                        Open in Spotify
                      </a>
                      <a
                        href={featuredTrack.spotifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1DB954] transition-all hover:scale-110 sm:h-12 sm:w-12"
                      >
                        <Play className="ml-0.5 h-5 w-5 fill-current sm:ml-1 sm:h-6 sm:w-6" />
                      </a>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Track list */}
              <div className="flex flex-col gap-4">
                {listTracks.map((track, index) => (
                  <motion.a
                    key={track.id}
                    href={track.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                    className={`group relative overflow-hidden rounded-xl ${spotifyCardColors[index]} p-3 transition-transform hover:scale-[1.02] sm:p-4`}
                  >
                    <div className="absolute right-2 top-2 z-10 text-white opacity-70 sm:right-3 sm:top-3">
                      <SpotifyIcon />
                    </div>
                    <div className="flex items-center gap-2 sm:gap-4">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-700 sm:h-16 sm:w-16">
                        <Image
                          src={track.albumArt}
                          alt={`${track.title} by ${track.artist}`}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="mb-0.5 truncate text-sm font-semibold text-white sm:mb-1 sm:text-base">
                          {track.title}
                        </h4>
                        <p className="truncate text-xs text-white/80 sm:text-sm">
                          {track.artist}
                        </p>
                      </div>
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white transition-all group-hover:bg-white/20 sm:h-8 sm:w-8">
                        <Play className="ml-0.5 h-3 w-3 fill-current sm:h-4 sm:w-4" />
                      </div>
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>
          </>
        )}
      </motion.div>
    </section>
  );
}
