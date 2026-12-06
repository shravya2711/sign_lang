# SignBridge — Bidirectional Sign Language Studio

**SignBridge** is an AI-powered web application that bridges communication between sign language users and non-signers by enabling real-time, two-way translation across **American Sign Language (ASL)** and **Indian Sign Language (ISL)**.

## Key Features
- **Text & Speech → Sign Video:** Converts typed English text or spoken audio into animated 3D/avatar sign language videos with gloss captions, playback speed controls, and video export.
- **Sign Video & Camera → Text & Speech:** Recognizes signs from live webcam feeds or uploaded video files (`.mp4`, `.webm`, `.mov`) and translates them into text and synthesized speech.
- **ASL & ISL Support:** Switch seamlessly between American Sign Language and Indian Sign Language across Live Studio, the Sign Dictionary, and the interactive Fingerspelling trainer.
- **Bidirectional Conversation Thread:** Maintains a live split-view dialogue history between spoken/typed messages and signed responses.

## Tech Stack
- **Frontend:** React / TypeScript (built via Google AI Studio)
- **AI / Recognition:** Gemini Multimodal API for video sign recognition & Text-to-Speech synthesis
