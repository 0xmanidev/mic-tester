#  MIC TESTER
this is a mic terster website that completely runs locally(client side)
<img width="1918" height="997" alt="Screenshot 2026-04-29 184215" src="https://github.com/user-attachments/assets/85f9a8a2-3d94-43af-a960-d7915c932256" />

The features I implemented in this project:
- live waveform 
- level meter
- peak signal 
- clipp
- sample rate 
- session duration

## how to run it
either go to the web page https://0xmanidev.github.io/mic-tester/ 
or <br>
```
Download the source code
Open the html file in a browser
Then click Start test
Grant microphone permission
Speak into your microphone
Watch waveform, level meter, and stats update live
Click Stop test to end the session
```
the browser I have tested:
- Chrome
- Firefox
- Edge
- Safari
- Brave
- helium

How I implemented the features:
- ``navigator.mediaDevices.getUserMedia()`` for microphone access
- AudioContext for audio processing
- AnalyserNode for waveform sampling
- RMS calculation for level measurement
- canvas rendering for visualization

License for this project MIT LICENSE

AI USAGE NONE

DEMO LINK

https://www.youtube.com/watch?v=4gx85PFcF3E
