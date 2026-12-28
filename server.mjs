
import http from "node:http";
import YTMusic from "./dist/index.mjs";

const music = new YTMusic();

await music.initialize();

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url, "http://localhost");
  const path = url.pathname.split("/").filter(Boolean);
  const q = url.searchParams.get("q");

  const send = (status, data) => {
    res.writeHead(status, {
      "Content-Type": "application/json; charset=utf-8"
    });
    res.end(JSON.stringify(data));
  };

  if (req.method !== "GET") {
    return send(405, { error: "Method not allowed" });
  }

  try {
    let result;

    if (path[0] === "health") {
      return send(200, { status: "online", app: "Bii Music API" });
    }

    if (path[0] === "search" && q) {
      switch (path[1]) {
        case "songs":
          result = await music.searchSongs(q);
          break;
        case "artists":
          result = await music.searchArtists(q);
          break;
        case "albums":
          result = await music.searchAlbums(q);
          break;
        case "playlists":
          result = await music.searchPlaylists(q);
          break;
        default:
          return send(404, { error: "Search type not found" });
      }
    } else if (path[0] === "song" && path[1]) {
      result = await music.getSong(path[1]);
    } else if (path[0] === "artist" && path[1]) {
      if (path[2] === "songs") {
        result = await music.getArtistSongs(path[1]);
      } else if (path[2] === "albums") {
        result = await music.getArtistAlbums(path[1]);
      } else {
        result = await music.getArtist(path[1]);
      }
    } else if (path[0] === "album" && path[1]) {
      result = await music.getAlbum(path[1]);
    } else if (path[0] === "playlist" && path[1]) {
      if (path[2] === "videos") {
        result = await music.getPlaylistVideos(path[1]);
      } else {
        result = await music.getPlaylist(path[1]);
      }
    } else if (path[0] === "lyrics" && path[1]) {
      result = await music.getLyrics(path[1]);
    } else if (path[0] === "lyrics-timed" && path[1]) {
      result = await music.getTimedLyrics(path[1]);
    } else {
      return send(404, { error: "Endpoint not found" });
    }

    return send(200, { success: true, data: result });
  } catch (error) {
    console.error(error);
    return send(500, {
      success: false,
      error: "YouTube Music request failed"
    });
  }
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Bii Music API running on port ${PORT}`);
});
