# Zenith

it's a map where you can add places and details about those places and videos or articles with those places and you can keep everything in one place so you don't forget about the thing you saw and then see it again two years later and worry about what else you've forgotten cause it'll all be in on place a place with places that are stored in one place

## Docker

```bash
git clone <repo-url>
cd zenith
cp backend/.env.example backend/.env
docker compose up --build -d
```

Open [http://localhost:8000](http://localhost:8000).


### Video downloads

Zenith can download videos from YouTube, Instagram, TikTok, or whatever via [yt-dlp](https://github.com/yt-dlp/yt-dlp). 

 use the **"Get cookies.txt LOCALLY"** Chrome extension (instructions below are for youtube. you'll need to add cookies for instagram, tiktok, whatever to that cookies.txt file too):

1. Open the Chrome Web Store and search for **"Get cookies.txt LOCALLY"** (or click [here](https://chromewebstore.google.com/detail/get-cookiestxt-locally/cclelndahbckbenkjhflpdbgdldlbecc))
2. Click the extension icon in your toolbar when you're on the desired site (e.g. youtube.com) 
3.  click **Export As** → **Cookies.txt**
4. Save the file somewhere on your machine, e.g. `C:\Users\you\cookies.txt`
5. Set the **absolute path** in `backend/.env`:
   ```ini
   YTDLP_COOKIES_FILE=C:\Users\you\cookies.txt
   ```
6. Restart the server
