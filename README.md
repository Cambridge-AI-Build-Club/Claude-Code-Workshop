# Guessbridge - Cambridge Location Game

A single-player browser-based geography game that challenges players to identify locations around Cambridge, UK from photographs. Players place markers on an interactive map to guess where photos were taken, earning points based on accuracy.

![Game Preview](screenshot.png)

## 🎮 Game Features

- **5 Days of Challenges**: Choose from 5 different days, each containing 4 unique location challenges
- **Side-by-Side Interface**: Image on the left, interactive OpenStreetMap on the right for simultaneous viewing
- **Real GPS Data**: All coordinates extracted from image EXIF metadata for accurate location matching
- **Smart Scoring System**: Points awarded inversely proportional to distance (max 1000 per round)
- **Progress Tracking**: Live score updates and round counter throughout gameplay
- **Results Analytics**: Detailed breakdown showing performance on each round
- **Responsive Design**: Works on desktop and mobile devices

## 🚀 Quick Start

### Prerequisites

- Python 3 (for local server)
- Modern web browser

### Running the Game

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/guessbridge.git
   cd guessbridge
   ```

2. **Start a local web server:**
   ```bash
   python3 -m http.server 8000
   ```

3. **Open your browser:**
   Navigate to `http://localhost:8000`

4. **Play:**
   - Click "Start Game"
   - Select a day (Day 1-5)
   - Look at the photo and click on the map to place your guess
   - Submit and see how close you were!
   - Complete all 4 rounds to see your final score

## 📁 Project Structure

```
guessbridge_cuabc_demo/
├── index.html              # Main HTML structure
├── styles.css              # All styling and responsive design
├── game.js                 # Game logic and map interactions
├── locations.json          # Location data with GPS coordinates
├── images/                 # Image library organized by day
│   ├── Day 1/
│   │   ├── Botanical Gardens.jpeg
│   │   ├── Espresso Lane Cafe.jpeg
│   │   ├── Squire Law Library.jpeg
│   │   └── Trinity Bar.jpeg
│   ├── Day 2/
│   ├── Day 3/
│   ├── Day 4/
│   └── Day 5/
└── README.md              # This file
```

## 🛠️ Technical Details

### Built With

- **HTML5/CSS3/Vanilla JavaScript** - No frameworks required
- **Leaflet.js** - Interactive map library
- **OpenStreetMap** - Map tiles and data
- **ExifTool** - GPS coordinate extraction from images

### Key Features Implementation

- **Distance Calculation**: Uses Haversine formula for accurate geographical distance
- **Scoring Algorithm**: `score = 1000 * e^(-0.001 * distance)` - exponential decay based on meters
- **Custom Markers**: CSS-based pin markers (red for guess, green for actual location)
- **Screen Management**: Class-based screen switching system
- **GPS Extraction**: Python script to extract coordinates from image EXIF data

## 📝 How This Was Built: Prompt Engineering Guide

This project was built entirely using AI assistance (Claude Code). Here's the sequence of prompts used to replicate this project:

### Phase 1: Initial Concept
```
Please help me make an MVP of a web game called Guessbridge.

Brief overview of the game:

A single-player browser game that tests how well users can recognize places around Cambridge.
Each round shows a random street-view image from somewhere in Cambridge. The player clicks on a
map to guess where the photo was taken. After submitting, the actual location is revealed, the
distance between the two points is displayed, and a score is calculated.

Gameplay:

1) Start — The user lands on a minimalist home screen with a single "Start Game" button.

2) Clicking start immediately loads one random image from a local folder of pre-selected Cambridge
locations. Each image in that folder is paired with a stored coordinate (latitude and longitude)
representing where it was taken.

3) Once the image is displayed, the player is prompted to guess where in Cambridge the photo was
taken on a map. On the top of the screen is the static image from the local folder, and on the
bottom is the OSM interface, zoomed in on Cambridge. The player clicks on the map to drop a red
marker. Once a marker is placed, a 'submit guess' button becomes active.

4) After clicking 'submit guess', the game reveals the true location (green marker), computes the
distance, displays text feedback, and shows a score. A play again button is displayed.
```

### Phase 2: Day-Based Structure
```
I just uploaded 8 days with 4 images each in the 'images' folder. I want players to be able to
select a day, and then they are shown each of the four images from that day and given a score
at the end.
```

### Phase 3: GPS Data Extraction
```
I've cut down to 5 days and have included names of each location. I need you to extract the
actual location from each image (you will find the coordinates in the metadata).
```

### Phase 4: Layout Refinement
```
A few changes:
1) I want the map and image side by side (instead of top and bottom)
2) When a guess is submitted, I want to see the result on the map (currently the popup is
   covering the map)
3) I want it to say the NAME of the correct location
4) Once all 4 rounds are completed I want the total score to pop up and the option to play
   another day
```

### Phase 5: UI Polish
```
The pin icons look very fat and oversized - please make them smaller and thinner.
```

### Phase 6: Bug Fixes
```
Still nothing happens when I click 'View Final Results'. The popup disappears but I see nothing.
There is also no option to play another day. Also the pins aren't working now - all it shows is
a shadow when I select a location. You must fix urgently.
```

### Key Lessons for Replication

1. **Start Simple**: Begin with core MVP functionality
2. **Iterate Based on Visuals**: See the UI first, then refine
3. **Be Specific About Layout**: Describe exact positioning (side-by-side, top/bottom, etc.)
4. **Debug with Logs**: When things break, ask for console logging
5. **Provide Screenshots**: Share what you're seeing for faster debugging
6. **Real Data First**: Use actual images with GPS data rather than placeholders
7. **Test Frequently**: Run the game after each major change

## 🎨 Customization

### Adding New Days

1. Create a new folder: `images/Day 6/`
2. Add 4 images with GPS EXIF data
3. Update `locations.json`:
   ```json
   {
     "id": 6,
     "name": "Day 6",
     "locations": [
       {
         "image": "images/Day 6/location1.jpg",
         "lat": 52.2053,
         "lng": 0.1218,
         "name": "Location Name"
       }
     ]
   }
   ```

### Extracting GPS Coordinates

If your images have GPS metadata:

```bash
exiftool -GPSLatitude -GPSLongitude -n image.jpg
```

### Adjusting Difficulty

Edit `game.js` line 223:
```javascript
const decayFactor = 0.001; // Lower = easier, Higher = harder
```

### Changing Scoring

Maximum score per round: Edit line 222 in `game.js`
```javascript
const maxScore = 1000; // Change to desired max score
```

## 📊 Current Locations

**Day 1**: Botanical Gardens, Espresso Lane Cafe, Squire Law Library, Trinity Bar
**Day 2**: Fitz Museum, Institute for Manufacturing, Selwyn College Hall, University Sports Centre
**Day 3**: British Antarctic Survey, Jesus Lane, Pembroke (Dolby Court), Scudamore's
**Day 4**: Cambridge Fire Station, Chemistry Department, Kiki's, Reiss
**Day 5**: Cavendish Laboratory, Great St Mary's, Queens College, St John's

## 🤝 Contributing

Contributions welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - feel free to use this project for any purpose.

## 🙏 Acknowledgments

- Built with Claude Code (Anthropic)
- Map data © OpenStreetMap contributors
- Images taken around Cambridge, UK
- Inspired by GeoGuessr

## 📞 Contact

For questions or suggestions, please open an issue on GitHub.

---

**Note**: This project requires a local web server to run due to browser security restrictions with loading local JSON files.
