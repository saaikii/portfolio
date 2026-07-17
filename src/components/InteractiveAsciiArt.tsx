import React, { useEffect, useRef, useState } from "react";
import { getPrecalculatedColors } from "../utils/rainbow";

interface InteractiveAsciiArtProps {
  isDarkMode?: boolean;
  themeColorRgb?: [number, number, number];
  isLanded?: boolean;
  isRainbow?: boolean;
  animationTrigger?: number;
  containerClassName?: string;
  canvasOpacity?: string;
  isPreview?: boolean;
}

// Complete pre-drawn ASCII Rose Art from rose-art.txt with proper string quotes
const ROSE_ART = [
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⣼⣿⣿⣿⣿⣿⣿⣿⣿⣤⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢠⣶⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣦⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣤⣶⣶⣦⣄⢀⣼⣿⣿⣿⣿⣿⠿⠛⠋⠉⠁⠀⠀⠉⠉⠛⠻⢿⣿⣦⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣤⣤⣤⣤⣤⣤⣶⣿⣿⣿⡿⠛⢻⣾⣿⣿⣿⠟⢋⣤⠾⠛⠛⠛⠛⠓⠄⠀⠀⠀⠀⠀⢉⡛⠿⣷⣶⠤⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠸⣿⣿⣿⣿⣿⣿⣿⣿⡟⠁⠀⢀⣾⣿⣿⠟⠁⠀⠉⣀⣤⣤⠀⢀⣤⣶⣿⣿⣿⣿⣷⣦⡀⠈⠙⠲⣦⣤⣄⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⣿⣿⣿⣿⣿⣿⠏⠀⡀⠀⣸⣿⣿⠋⠀⣠⣶⣿⣿⠟⠁⣴⣿⣿⣿⠟⣉⣤⣤⣤⡉⠛⠆⠀⠀⠀⠙⢿⣿⣷⣦⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢹⣿⣿⣿⣿⣿⡟⠀⣼⠇⢀⣿⣿⡇⠀⢰⣿⣿⣿⠃⠀⢰⣿⣿⣿⣡⣾⣿⡿⠿⣿⣿⡆⠀⠀⢰⡄⠀⠀⠙⣿⣿⣿⣷⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⣿⣿⣿⣿⡇⢰⣿⠀⢸⣿⣿⣇⠀⠀⢻⣿⠃⠀⠀⣿⣿⣿⣿⣿⣿⣿⣀⣀⣼⣿⠇⠀⣧⠀⣿⡄⠀⠀⠈⣿⣿⣿⣷⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠸⣿⣿⣿⣿⡇⢸⣿⠀⢸⣿⣿⣿⣆⢠⡀⠹⠀⠀⠀⣿⣿⣿⣿⣿⣿⣿⣷⣮⣭⣥⣤⣾⡇⣸⣿⣿⠀⠀⠀⢸⣿⣿⣿⡆⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⠀⠻⣿⣿⣿⡇⠘⣿⡄⠘⣿⣿⣿⣿⣧⡙⣷⣦⣄⡀⢸⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡿⣫⣾⣿⣿⣿⠀⢸⠀⢸⣿⣿⣿⡇⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⡞⠀⠀⠻⣿⣿⣷⡀⠹⣇⠀⢻⣿⣿⣿⣿⣿⣦⡛⢿⣿⣿⣶⣦⣭⣭⣍⣉⣉⣭⣭⣶⣿⣿⣿⣿⣿⠃⢀⣿⠀⣾⣿⣿⣿⢁⣀⣀⡀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣼⠁⠀⠀⢀⠹⣿⣿⣷⡄⠈⠀⠘⣿⣿⣿⣿⣿⣿⣿⣦⣍⠻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠟⠁⣠⣿⢏⣾⣿⣿⣿⠏⠙⣿⣿⣿⣦⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣿⠀⠀⠀⣾⣆⠘⢿⣿⣿⣦⣀⠀⠸⣿⣿⣿⣿⣿⣿⣿⣿⣷⣦⣙⠻⢿⣿⣿⣿⣿⣿⡿⠿⠋⠁⠠⠞⣫⣵⣿⣿⣿⠟⠁⣠⠇⢸⣿⣿⣿⡇⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⣸⣿⠀⠀⢠⣿⣿⣄⠀⠹⣿⣿⣿⣷⣄⡉⠻⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣶⣭⣉⠉⢉⣀⣀⣀⣤⣴⣶⣿⣿⡿⠿⠋⠁⣠⣾⡿⠀⣸⣿⣿⣿⣷⡀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⣯⠀⠀⣾⣿⣿⣿⣦⡀⠈⠻⢿⣿⣿⣿⣷⣦⣌⡉⠛⠿⢿⣿⣿⣿⣿⣿⣿⣿⣷⣶⣭⣉⡉⠉⠉⠉⠉⠀⢀⣀⣴⣾⣿⡿⠁⣰⣿⣿⣿⣿⣿⣿⣦⡀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⣿⠀⠀⣿⣿⣿⣿⣿⣿⣦⡀⠀⠙⢿⣿⣿⣿⣿⣿⣿⣶⣤⣤⣈⣉⠙⠛⠛⠛⠛⠛⠛⢛⣛⣉⣥⣤⣶⣾⣿⣿⣿⣿⠏⢀⣴⣿⣿⣿⣿⣿⣿⣿⣿⣷",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⣿⡄⠀⣿⣿⣿⣿⣿⣿⣿⣿⣦⡀⠀⠙⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡿⠋⣡⣴⣿⣿⣿⠿⠛⠛⠉⠉⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⢻⣿⣷⠀⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣧⡄⠀⠙⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡿⠟⢋⣥⣴⡿⠟⣻⠏⠁⠀⠀⠀⢰⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⡄⠀⠀⠘⣿⣿⣧⠸⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣧⡀⠀⠻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠿⠛⠋⠁⠀⠀⣀⣠⣤⣶⣿⠋⠀⠀⠀⠀⢀⡞⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⢷⡀⠀⠀⠹⣿⣿⣧⢻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣦⠀⠙⣿⣿⣿⣿⣿⣿⣿⣿⣿⠟⠋⢁⣀⣤⣴⣶⣾⣿⣿⣿⣿⡿⠁⠀⠀⠀⠀⠀⣾⠁⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠸⣷⡀⠀⠀⠹⣿⣿⣷⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣧⠀⠹⣿⣿⣿⣿⣿⡿⢋⣠⣴⣾⣿⣿⣿⣿⣿⣿⣿⣿⣿⡿⠁⠀⠀⠀⠀⢀⣾⠃⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠹⣿⣦⡀⠀⠙⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⠀⢿⣿⣿⣿⢋⣴⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡿⠁⠀⠀⠀⠀⣰⣿⠋⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠙⣿⣿⣷⣦⣌⣻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣇⢸⣿⡿⣵⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡟⠁⠀⠀⠀⣠⣾⡿⠁⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⢨⣿⣾⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡿⠋⠀⠀⣀⣴⣿⡿⠋⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⣠⠀⠀⠀⠀⠀⠈⠛⠿⣿⣿⣿⣿⡿⣿⣿⣿⣿⣽⣿⠿⣿⣿⣿⣿⣿⢸⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠟⠋⢀⣠⣴⣾⣿⡿⠋⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⣼⡏⠀⠀⠀⠀⠀⠀⠀⠀⠀⠉⠉⠉⠉⠈⢹⣿⣿⣿⣿⣿⣿⣮⣭⣛⣛⣹⠿⠿⠿⠿⠿⠿⠿⠟⣛⣋⣡⣤⣶⣿⣿⣿⡿⠟⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⢠⣾⣿⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡿⠿⠋⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⢸⣿⣿⣿⣷⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠘⣿⣿⣿⣿⣿⡿⣿⣛⣭⣭⣽⣿⣛⣛⠛⠛⠛⠛⠋⠉⠉⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⢸⣿⣿⣿⣿⣦⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣿⣿⣿⠟⠁⠀⠀⠉⠛⢿⣿⣿⣿⣿⣿⣶⣤⣄⣀⠀⠀⠀⠀⠀⢀⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⣼⣿⣿⣿⣿⣿⣷⣦⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⣿⣿⠁⠀⠀⠀⠀⠀⠀⠀⠙⠻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠿⠛⠋⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⣿⣿⣿⣿⣿⣿⣿⣿⣿⣦⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣾⣿⠇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠉⠉⠉⠉⠉⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⣤⣄⠀⠀⠀⠀⠀⢸⣿⡟⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⢻⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣷⣄⠀⠀⠀⢸⣿⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣀⣤⣴⣶⣶⣶⣶⣿⣷⣶⣶⣶⣶⣤⣤⡀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠘⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣧⠀⠀⣿⣿⠃⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⣴⣾⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡿⠟⠋⠉⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⢿⣿⣿⣿⣿⣿⣿⣿⣿⣷⣯⡻⣿⣿⣿⣇⠀⣿⣿⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣴⣾⣿⣿⣿⣿⣿⣿⣿⣻⣿⣿⣿⣿⣿⣿⠟⠉⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠙⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣮⡻⣿⣿⣸⣿⣿⠀⠀⠀⠀⠀⠀⠀⠀⢀⣴⣴⣿⣿⣿⣿⣿⣿⣟⣿⣾⣿⣿⣿⣿⣿⣿⠟⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠉⠻⣿⣿⣿⣿⣿⣿⣿⣿⣿⡜⣿⢹⣿⣿⠀⠀⠀⠀⠀⠀⠀⣰⣿⣿⣿⣿⣿⣿⢟⣫⣾⣿⣿⣿⣿⣿⣿⣿⡿⠋⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠈⠻⣿⣿⣿⣿⣿⣿⣿⣿⡍⢸⣿⣿⠀⠀⠀⠀⠀⠀⣰⣿⣿⣿⣿⣿⢟⣵⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠅⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠉⠉⠛⠛⠛⠛⠉⣧⢸⣿⣿⠀⠀⠀⠀⠀⠀⣿⣿⣿⣿⠟⣵⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠋⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠘⣿⣿⣿⡇⠀⠀⠀⠀⢸⣿⣿⡿⣡⣾⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠟⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢹⣿⣿⡇⠀⠀⠀⠀⢸⣿⠟⣴⣿⣿⣿⣿⣿⣿⣿⣿⣿⡿⠟⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⢿⣿⣿⠀⠀⠀⠀⠸⢋⣾⣿⣿⣿⣿⣿⣿⣿⣿⣿⡭⠆⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⣿⣿⡇⠀⠀⠀⢀⣿⣿⣿⣿⣿⣿⣿⣿⠟⠛⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⣿⣿⣷⠀⠀⢀⣿⠏⠉⠉⠉⠉⠉⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⣿⣿⡇⠀⣾⡏⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⢿⣿⣿⣼⡟⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠸⣿⣿⣿⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢹⣿⣿⣧⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢻⣿⣿⣷⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⢿⣿⣿⣷⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⢻⣿⣿⣷⡄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢻⣿⣿⣿⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠻⣿⣿⣿⣧⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠉⠛⠿⠿⣷⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀"
];

// Determine if a character is blank / whitespace (including Braille empty patterns)
const isSpace = (char: string): boolean => {
  return char === " " || char === "⠀" || char === "\u2800" || char === "\u00A0" || char === "";
};

interface ActiveChar {
  char: string;
  row: number; // original row in ASCII block
  col: number; // original column in ASCII block
  u: number;   // normalized coordinate X (0-1) inside boundaries
  v: number;   // normalized coordinate Y (0-1) inside boundaries
  noise: number; // stable random noise for staggered pixel growth
}

// Statically compile active non-space characters of the Rose
const activeChars: ActiveChar[] = [];
let minRow = 1e9, maxRow = -1e9;
let minCol = 1e9, maxCol = -1e9;

ROSE_ART.forEach((line, r) => {
  for (let c = 0; c < line.length; c++) {
    const char = line[c];
    if (!isSpace(char)) {
      if (r < minRow) minRow = r;
      if (r > maxRow) maxRow = r;
      if (c < minCol) minCol = c;
      if (c > maxCol) maxCol = c;
    }
  }
});

const widthCols = maxCol - minCol + 1;
const heightRows = maxRow - minRow + 1;

ROSE_ART.forEach((line, r) => {
  for (let c = 0; c < line.length; c++) {
    const char = line[c];
    if (!isSpace(char)) {
      // Deterministic pseudo-random noise between 0.0 and 1.0 based on coordinates
      const noiseVal = Math.abs(Math.sin(r * 12.9898 + c * 78.233) * 43758.5453) % 1.0;
      activeChars.push({
        char,
        row: r,
        col: c,
        u: (c - minCol) / widthCols,
        v: (r - minRow) / heightRows,
        noise: noiseVal,
      });
    }
  }
});

// Complete pre-drawn ASCII Rose Art 2 from rose-art2.txt
const ROSE_ART_2 = [
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢠⠖⠉⠉⠁⠀⠉⠛⣁⣤⢧⣄⣀⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⢠⣦⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⢾⠀⠀⢠⣀⡔⠊⠘⣧⠤⢄⡀⠀⠘⠶⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⣾⣿⣷⣄⠀⠀⠀⠀⢀⡄⣰⠇⠘⡆⢰⡿⠟⢀⡴⢂⡉⣓⣦⠹⣧⢀⠀⡸⠷⣄⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⢸⣿⣿⡿⣿⡆⠀⢀⣴⣻⢸⠃⠠⣸⠃⣼⣄⣰⠏⢷⡃⣾⣿⡏⢳⡝⡧⠂⣷⣦⣠⣸⠄⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⣀⠘⣿⣿⣿⣿⣇⣴⣿⣿⣿⣼⡄⠀⢹⡄⢻⡙⠛⠂⠨⣕⢿⡯⠤⣾⣼⡧⠋⣏⠁⠀⠉⣦⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⢹⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠁⠹⢮⣢⣿⡈⣧⠀⠀⠀⠀⠙⠽⠤⣯⣿⠀⣰⣟⠀⠀⠀⠘⠆⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⢸⣿⣿⣿⣿⣿⡿⠿⠿⠟⠻⣆⡀⣀⣉⣛⣿⣿⣦⢰⠀⡀⠀⠀⢀⣟⣣⡾⠋⠀⠀⢀⣀⣠⠎⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠘⣿⣿⣿⡿⠋⠀⠀⢄⣠⠶⠺⠿⠁⠈⠉⠀⠉⠛⠻⣷⣷⣶⢾⡛⠻⠉⠉⠀⣠⡶⢋⡽⣤⣶⣿⣿⣿⣿⣶⣤⣄",
  "⠀⠀⠀⠀⠀⠀⠈⣿⠥⣀⠀⠀⠐⣼⠏⠀⣀⣤⣀⣀⣀⣸⠀⢀⠀⠈⢹⡿⣶⣤⠤⡤⣶⡾⠉⢀⣏⡼⢿⣿⣿⣿⣿⡿⠛⠉⠉",
  "⠀⠀⠀⠀⠀⠀⢸⡇⠀⠀⠈⠑⣵⠏⢀⡼⣋⣽⡳⣟⠻⣿⣷⡌⡰⠀⠀⣿⡆⠙⠆⠀⣠⣤⣶⣿⣟⣀⣀⣈⠉⠉⠁⠀⠀⠀⠀",
  "⠀⠀⠀⣠⣶⣿⣿⡇⠀⠀⠀⠢⣿⡞⢁⡼⡿⣿⡇⢸⠀⡟⣸⢿⣧⠁⠀⢿⢷⣶⣶⣾⣿⣿⣿⣿⡿⣍⡁⠈⠳⣄⠀⠀⠀⠀⠀",
  "⠀⠀⣴⣿⣿⣿⣿⣄⠀⠀⠑⣛⣿⣄⠈⣷⣻⣛⡵⢏⡼⣷⠁⢸⣧⢇⠇⣼⠀⢻⣿⣿⣿⣿⠟⠀⠓⠮⣍⣲⠶⠒⠛⠒⠀⠀⠀",
  "⢠⡾⠿⠿⠿⠿⠿⡟⠀⠀⠀⠀⣘⣿⡀⣿⠀⠀⠒⠉⢀⢹⣷⠟⣿⣫⣾⠃⠀⠈⣿⣿⣋⣁⣠⣖⣒⡦⣄⡀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠘⣇⡀⠀⠐⠒⠚⠛⠻⣾⣦⣦⣈⣲⠶⠟⢁⣼⠿⣿⡄⠀⠀⢠⣁⣤⡴⠞⠻⣿⣛⣓⠞⠋⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⡇⠉⠉⠳⢶⣄⠀⠈⡥⠚⠛⠉⠀⢀⣴⣿⠃⠀⠈⢳⢀⣴⣿⣟⣿⣷⣶⣤⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠉⠒⢦⣀⠉⢛⣦⣈⣀⣠⣤⣴⣶⠿⠃⠁⡀⠀⢀⡞⠙⣿⣿⣿⣿⣿⣿⣿⣿⣦⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠙⠶⠤⠼⠟⣏⠉⠙⠈⠀⠀⣀⣸⡶⣯⣀⣀⠈⠛⠿⠿⠿⠿⠿⠟⠛⠋⠁⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠘⢶⣄⣠⠶⠋⣹⢹⠃⣿⣿⣿⣿⣦⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢠⣟⣽⡇⠀⢠⣿⠏⠀⣿⣿⣿⣿⣿⣿⣆⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣾⠞⠁⡇⣠⠟⠁⠀⠀⠹⣿⣿⣿⣿⣽⣿⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠁⠀⢠⠟⠁⠀⠀⠀⠀⠀⠈⠻⢿⣿⣿⣿⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀",
  "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠉⠻⣿⠃⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀"
];

// Statically compile active non-space characters of Rose 2
const activeChars2: ActiveChar[] = [];
let minRow2 = 1e9, maxRow2 = -1e9;
let minCol2 = 1e9, maxCol2 = -1e9;

ROSE_ART_2.forEach((line, r) => {
  for (let c = 0; c < line.length; c++) {
    const char = line[c];
    if (!isSpace(char)) {
      if (r < minRow2) minRow2 = r;
      if (r > maxRow2) maxRow2 = r;
      if (c < minCol2) minCol2 = c;
      if (c > maxCol2) maxCol2 = c;
    }
  }
});

const widthCols2 = maxCol2 - minCol2 + 1;
const heightRows2 = maxRow2 - minRow2 + 1;

ROSE_ART_2.forEach((line, r) => {
  for (let c = 0; c < line.length; c++) {
    const char = line[c];
    if (!isSpace(char)) {
      const noiseVal = Math.abs(Math.sin(r * 12.9898 + c * 78.233) * 43758.5453) % 1.0;
      activeChars2.push({
        char,
        row: r,
        col: c,
        u: (c - minCol2) / widthCols2,
        v: (r - minRow2) / heightRows2,
        noise: noiseVal,
      });
    }
  }
});

export const InteractiveAsciiArt: React.FC<InteractiveAsciiArtProps> = ({
  isDarkMode = true,
  themeColorRgb = [244, 63, 94], // elegant rose red default
  isLanded = true,
  isRainbow = false,
  animationTrigger = 0,
  containerClassName,
  canvasOpacity,
  isPreview = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const landStartTimeRef = useRef<number | null>(null);

  useEffect(() => {
    landStartTimeRef.current = null;
  }, [animationTrigger]);

  const [isInView, setIsInView] = useState(false);

  // Screen intersection check to pause execution off-screen
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      {
        rootMargin: "250px 0px 250px 0px",
        threshold: 0.01,
      }
    );

    observer.observe(container);
    return () => {
      observer.unobserve(container);
    };
  }, []);

  const themeColorRef = useRef(themeColorRgb);
  useEffect(() => {
    themeColorRef.current = themeColorRgb;
  }, [themeColorRgb]);

  const isRainbowRef = useRef(isRainbow);
  useEffect(() => {
    isRainbowRef.current = isRainbow;
  }, [isRainbow]);

  const isDarkModeRef = useRef(isDarkMode);
  useEffect(() => {
    isDarkModeRef.current = isDarkMode;
  }, [isDarkMode]);

  // Interpolated interactive cursor position
  const mouseRef = useRef({
    x: -1000,
    y: -1000,
    targetX: -1000,
    targetY: -1000,
    radius: 28,
    active: false
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleMouseMove = (e: MouseEvent) => {
      // Disable ink reveal effect on touch screens/mobile devices
      const isCoarse = window.matchMedia("(pointer: coarse)").matches;
      const supportsHover = window.matchMedia("(hover: hover)").matches;
      if (isCoarse || !supportsHover) {
        return;
      }

      const rect = container.getBoundingClientRect();
      const clientX = e.clientX;
      const clientY = e.clientY;

      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        mouseRef.current.targetX = clientX - rect.left;
        mouseRef.current.targetY = clientY - rect.top;
        mouseRef.current.active = true;
      } else {
        mouseRef.current.targetX = -1000;
        mouseRef.current.targetY = -1000;
        mouseRef.current.active = false;
      }
    };

    const handleMouseLeave = () => {
      mouseRef.current.targetX = -1000;
      mouseRef.current.targetY = -1000;
      mouseRef.current.active = false;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseleave", handleMouseLeave, { passive: true });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!isInView || !isLanded) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

        // Persist cell trail trace levels in a Float32Array
    const trailVal = new Float32Array(activeChars.length);
    const trailValLeft = new Float32Array(activeChars2.length);
    const trailValRight = new Float32Array(activeChars2.length);
    let lastDrawTime = 0;
    let lastTime = 0;
    let smoothDevX = 0;
    let smoothDevY = 0;
    const fpsInterval = 1000 / 36; // Capped at 36 FPS for extremely low overhead while remaining silky smooth

    let animId: number;
    let width = (canvas.width = container.clientWidth || window.innerWidth);
    let height = (canvas.height = container.clientHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas || !container) return;
      width = canvas.width = container.clientWidth || window.innerWidth;
      height = canvas.height = container.clientHeight || window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const render = (timeFrame: number) => {
      animId = requestAnimationFrame(render);

      if (!lastDrawTime) {
        lastDrawTime = timeFrame;
      }
      const elapsed = timeFrame - lastDrawTime;

      // Throttle rendering
      if (elapsed < fpsInterval) return;
      lastDrawTime = timeFrame - (elapsed % fpsInterval);

      if (landStartTimeRef.current === null) {
        landStartTimeRef.current = timeFrame;
      }
      const elapsedLand = timeFrame - landStartTimeRef.current;
      const landDuration = 3200;
      const landProgress = Math.min(1.0, elapsedLand / landDuration);

      // Smooth step easing
      const easedProgress = landProgress < 0.5
        ? 4 * landProgress * landProgress * landProgress
        : 1 - Math.pow(-2 * landProgress + 2, 3) / 2;

      ctx.clearRect(0, 0, width, height);

      const m = mouseRef.current;
      m.x += (m.targetX - m.x) * 0.12;
      m.y += (m.targetY - m.y) * 0.12;

      const hasActiveMouse = m.targetX > -500;
      // Use m.targetX / m.targetY directly to avoid double-lag or bounce, for a direct/straight parallax feel
      const targetDevX = hasActiveMouse ? (m.targetX / width) - 0.5 : 0;
      const targetDevY = hasActiveMouse ? (m.targetY / height) - 0.5 : 0;

      // Snappy single-layer tracking (0.35) for instant, non-bouncy response
      smoothDevX += (targetDevX - smoothDevX) * 0.35;
      smoothDevY += (targetDevY - smoothDevY) * 0.35;

      const maxParallaxX = 40;
      const maxParallaxY = 30;

      // Left Rose: horizontal is inverted (moves inward on left move); vertical is NOT inverted (moves down on down move)
      const leftRoseParallaxX = -smoothDevX * maxParallaxX;
      const leftRoseParallaxY = smoothDevY * maxParallaxY;

      // Right Rose: horizontal is NOT inverted (moves inward on left move); vertical is NOT inverted (moves down on down move)
      const rightRoseParallaxX = smoothDevX * maxParallaxX;
      const rightRoseParallaxY = smoothDevY * maxParallaxY;

      if (lastTime === 0) {
        lastTime = timeFrame;
      }
      const dt = Math.min(0.1, (timeFrame - lastTime) * 0.001);
      lastTime = timeFrame;

      const t = timeFrame * 0.001;
      const isDark = isDarkModeRef.current;
      let [tr, tg, tb] = themeColorRef.current;
      if (isRainbowRef.current) {
        const hue = (timeFrame / 33.333) % 360;
        [tr, tg, tb] = getPrecalculatedColors(hue).rgb;
      }

      // Responsive sizing of the Rose grid to fit perfectly on the screen
      const isMobile = width < 768;
      const maxW = isMobile ? width * 0.95 : width * 0.85;
      const maxH = isMobile ? height * 0.76 : height * 0.82;

      const fontSizeW = maxW / (widthCols * 0.52);
      const fontSizeH = maxH / (heightRows * 1.1);
      const calculatedFontSize = Math.min(fontSizeW, fontSizeH);
      const finalFontSize = Math.max(3.8, Math.min(12, calculatedFontSize));

      const cw = finalFontSize * 0.52;
      const ch = finalFontSize * 1.1;

      const artW = widthCols * cw;
      const artH = heightRows * ch;

      const startX = (width - artW) / 2;
      // Centered position slightly shifted down so it doesn't get cut off at the top
      const startY = (height - artH) / 2 + (isMobile ? 15 : 30);

      ctx.font = `bold ${finalFontSize.toFixed(1)}px system-ui, -apple-system, sans-serif`;
      ctx.textBaseline = "top";

      const radiusSq = m.radius * m.radius;

      activeChars.forEach((item, idx) => {
        // Static rest state (no continuous sway) as requested
        const sway = 0;

        // Growth progress calculation
        // item.v goes from 0 (top/bloom) to 1 (bottom/stem)
        // We want bottom to grow first (v=1), top to grow last (v=0)
        // baseVertical ranges from 0.0 at the bottom (v=1.0) to 0.72 at the top (v=0.0)
        const baseVertical = (1.0 - item.v) * 0.72;
        
        // Add a high-frequency stable per-pixel stagger delay to make characters appear individually by pixel
        const pixelDelay = item.noise * 0.16;
        const startP = baseVertical + pixelDelay;
        
        // Each individual pixel completes its grow-in quickly (over 12% of the timeline) once its start threshold is crossed
        const charP = Math.max(0, Math.min(1.0, (landProgress - startP) / 0.12));
        
        // Easing for individual character entrance
        const easedCharP = charP * charP * (3 - 2 * charP); // smoothstep

        // Elegant micro rising effect during growth (starts slightly lower and sprouts upwards)
        const riseOffset = 8.0 * (1.0 - easedCharP);

        const originalPx = startX + (item.col - minCol) * cw + sway;
        const originalPy = startY + (item.row - minRow) * ch + riseOffset;

        let warpX = originalPx;
        let warpY = originalPy;
        let influence = 0;

        // Hover effect: calculate proximity to cursor for solid cell highlights
        if (hasActiveMouse) {
          const dx = originalPx - m.x;
          const dy = originalPy - m.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < radiusSq) {
            const dist = Math.sqrt(distSq);
            influence = Math.cos((dist / m.radius) * Math.PI * 0.5);
          }
        }

        // Apply interactive trail paint logic
        if (influence > 0) {
          if (influence > trailVal[idx]) {
            trailVal[idx] = influence;
          }
        }

        // Decay trail trace value smoothly over time
        if (trailVal[idx] > 0) {
          trailVal[idx] -= dt * 0.85; // Fades completely in ~1.2s to leave a gorgeously rich trace
          if (trailVal[idx] < 0) {
            trailVal[idx] = 0;
          }
        }

        const activeTrail = trailVal[idx];

        // Only render if this character has started growing
        if (easedCharP > 0) {
          const baseOpacity = isDark
            ? (isPreview ? 0.95 : 0.55 + (1.0 - item.v) * 0.40)
            : (isPreview ? 0.95 : 0.65 + (1.0 - item.v) * 0.30);

          // Scaled opacity based on character growth progress
          const activeOpacity = baseOpacity * easedCharP;

          // Gentle tip glow (brightens slightly as the character is actively sprouting/unfurling)
          const growthGlow = Math.sin(charP * Math.PI) * 0.45; // peaks at 0.45 when charP is 0.5

          if (activeTrail > 0.02) {
            // High-fidelity block cell background highlight trail
            const blockOpacity = activeTrail * easedCharP;

            // Draw solid rectangular background block covering the character cell
            ctx.fillStyle = `rgba(${tr}, ${tg}, ${tb}, ${blockOpacity})`;
            ctx.fillRect(warpX - 0.5, warpY, cw + 1.0, ch);

            // Draw the character on top of the block in its flat negative cutout color (the background color)
            if (isDark) {
              ctx.fillStyle = `rgba(0, 0, 0, ${blockOpacity})`;
            } else {
              ctx.fillStyle = `rgba(255, 255, 255, ${blockOpacity})`;
            }
          } else {
            // Normal elegant render state (no hover block highlight)
            let color = "";
            if (growthGlow > 0) {
              const hoverOpacity = activeOpacity + (1.0 - activeOpacity) * growthGlow;
              if (isDark) {
                const rCol = Math.min(255, Math.floor(tr + (255 - tr) * growthGlow * 0.5));
                const gCol = Math.min(255, Math.floor(tg + (255 - tg) * growthGlow * 0.5));
                const bCol = Math.min(255, Math.floor(tb + (255 - tb) * growthGlow * 0.5));
                color = `rgba(${rCol}, ${gCol}, ${bCol}, ${hoverOpacity})`;
              } else {
                const rCol = Math.max(0, Math.floor(tr * (1.0 - growthGlow * 0.25)));
                const gCol = Math.max(0, Math.floor(tg * (1.0 - growthGlow * 0.25)));
                const bCol = Math.max(0, Math.floor(tb * (1.0 - growthGlow * 0.25)));
                color = `rgba(${rCol}, ${gCol}, ${bCol}, ${hoverOpacity})`;
              }
            } else {
              color = `rgba(${tr}, ${tg}, ${tb}, ${activeOpacity})`;
            }
            ctx.fillStyle = color;
          }

          ctx.fillText(item.char, warpX, warpY);
        }
      });

      // Sizing and positioning calculations for small roses (ROSE_ART_2)
      const finalFontSize2 = finalFontSize * 0.8; // Increased from 0.65 to 0.8 for a slightly larger and more detailed presence
      const cw2 = finalFontSize2 * 0.52;
      const ch2 = finalFontSize2 * 1.1;

      const artW2 = widthCols2 * cw2;
      const artH2 = heightRows2 * ch2;

      // Position them flanking the middle area of the big rose with elegant, spacious separation
      const gap = Math.max(35, cw * 7); // Clean, comfortable clearance on either side of the wide middle petals
      const leftStartX = startX - artW2 - gap;
      const rightStartX = startX + artW + gap;
      const sideStartY = startY + (artH - artH2) / 2; // Positioned symmetrically in the middle vertical zone

      // Only show side roses if there is plenty of room on screen
      const showSideRoses = width >= 1024 && (leftStartX > 20) && (rightStartX + artW2 < width - 20);

      if (showSideRoses) {
        // Draw Left small rose
        ctx.font = `bold ${finalFontSize2.toFixed(1)}px system-ui, -apple-system, sans-serif`;

        activeChars2.forEach((item, idx) => {
          // Static rest state (no continuous sway) as requested
          const sway = 0;

          const baseVertical = (1.0 - item.v) * 0.72;
          const pixelDelay = item.noise * 0.16;
          const startP = baseVertical + pixelDelay;
          const charP = Math.max(0, Math.min(1.0, (landProgress - startP) / 0.12));
          const easedCharP = charP * charP * (3 - 2 * charP);
          const riseOffset = 6.0 * (1.0 - easedCharP);

          const originalPx = leftStartX + (item.col - minCol2) * cw2 + sway;
          const originalPy = sideStartY + (item.row - minRow2) * ch2 + riseOffset;

          let warpX = originalPx + leftRoseParallaxX;
          let warpY = originalPy + leftRoseParallaxY;
          let influence = 0;

          if (hasActiveMouse) {
            const dx = warpX - m.x;
            const dy = warpY - m.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < radiusSq) {
              const dist = Math.sqrt(distSq);
              influence = Math.cos((dist / m.radius) * Math.PI * 0.5);
            }
          }

          if (influence > 0) {
            if (influence > trailValLeft[idx]) {
              trailValLeft[idx] = influence;
            }
          }

          if (trailValLeft[idx] > 0) {
            trailValLeft[idx] -= dt * 0.85;
            if (trailValLeft[idx] < 0) {
              trailValLeft[idx] = 0;
            }
          }

          const activeTrail = trailValLeft[idx];

          if (easedCharP > 0) {
            const baseOpacity = isDark
              ? (isPreview ? 0.95 : 0.45 + (1.0 - item.v) * 0.35)
              : (isPreview ? 0.95 : 0.55 + (1.0 - item.v) * 0.25);

            const activeOpacity = baseOpacity * easedCharP;
            const growthGlow = Math.sin(charP * Math.PI) * 0.45;

            if (activeTrail > 0.02) {
              const blockOpacity = activeTrail * easedCharP;
              ctx.fillStyle = `rgba(${tr}, ${tg}, ${tb}, ${blockOpacity})`;
              ctx.fillRect(warpX - 0.5, warpY, cw2 + 1.0, ch2);

              if (isDark) {
                ctx.fillStyle = `rgba(0, 0, 0, ${blockOpacity})`;
              } else {
                ctx.fillStyle = `rgba(255, 255, 255, ${blockOpacity})`;
              }
            } else {
              let color = "";
              if (growthGlow > 0) {
                const hoverOpacity = activeOpacity + (1.0 - activeOpacity) * growthGlow;
                if (isDark) {
                  const rCol = Math.min(255, Math.floor(tr + (255 - tr) * growthGlow * 0.5));
                  const gCol = Math.min(255, Math.floor(tg + (255 - tg) * growthGlow * 0.5));
                  const bCol = Math.min(255, Math.floor(tb + (255 - tb) * growthGlow * 0.5));
                  color = `rgba(${rCol}, ${gCol}, ${bCol}, ${hoverOpacity})`;
                } else {
                  const rCol = Math.max(0, Math.floor(tr * (1.0 - growthGlow * 0.25)));
                  const gCol = Math.max(0, Math.floor(tg * (1.0 - growthGlow * 0.25)));
                  const bCol = Math.max(0, Math.floor(tb * (1.0 - growthGlow * 0.25)));
                  color = `rgba(${rCol}, ${gCol}, ${bCol}, ${hoverOpacity})`;
                }
              } else {
                color = `rgba(${tr}, ${tg}, ${tb}, ${activeOpacity})`;
              }
              ctx.fillStyle = color;
            }

            ctx.fillText(item.char, warpX, warpY);
          }
        });

        // Draw Right small rose
        activeChars2.forEach((item, idx) => {
          // Static rest state (no continuous sway) as requested
          const sway = 0;

          const baseVertical = (1.0 - item.v) * 0.72;
          const pixelDelay = item.noise * 0.16;
          const startP = baseVertical + pixelDelay;
          const charP = Math.max(0, Math.min(1.0, (landProgress - startP) / 0.12));
          const easedCharP = charP * charP * (3 - 2 * charP);
          const riseOffset = 6.0 * (1.0 - easedCharP);

          const originalPx = rightStartX + (item.col - minCol2) * cw2 + sway;
          const originalPy = sideStartY + (item.row - minRow2) * ch2 + riseOffset;

          let warpX = originalPx + rightRoseParallaxX;
          let warpY = originalPy + rightRoseParallaxY;
          let influence = 0;

          if (hasActiveMouse) {
            const dx = warpX - m.x;
            const dy = warpY - m.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < radiusSq) {
              const dist = Math.sqrt(distSq);
              influence = Math.cos((dist / m.radius) * Math.PI * 0.5);
            }
          }

          if (influence > 0) {
            if (influence > trailValRight[idx]) {
              trailValRight[idx] = influence;
            }
          }

          if (trailValRight[idx] > 0) {
            trailValRight[idx] -= dt * 0.85;
            if (trailValRight[idx] < 0) {
              trailValRight[idx] = 0;
            }
          }

          const activeTrail = trailValRight[idx];

          if (easedCharP > 0) {
            const baseOpacity = isDark
              ? (isPreview ? 0.95 : 0.45 + (1.0 - item.v) * 0.35)
              : (isPreview ? 0.95 : 0.55 + (1.0 - item.v) * 0.25);

            const activeOpacity = baseOpacity * easedCharP;
            const growthGlow = Math.sin(charP * Math.PI) * 0.45;

            if (activeTrail > 0.02) {
              const blockOpacity = activeTrail * easedCharP;
              ctx.fillStyle = `rgba(${tr}, ${tg}, ${tb}, ${blockOpacity})`;
              ctx.fillRect(warpX - 0.5, warpY, cw2 + 1.0, ch2);

              if (isDark) {
                ctx.fillStyle = `rgba(0, 0, 0, ${blockOpacity})`;
              } else {
                ctx.fillStyle = `rgba(255, 255, 255, ${blockOpacity})`;
              }
            } else {
              let color = "";
              if (growthGlow > 0) {
                const hoverOpacity = activeOpacity + (1.0 - activeOpacity) * growthGlow;
                if (isDark) {
                  const rCol = Math.min(255, Math.floor(tr + (255 - tr) * growthGlow * 0.5));
                  const gCol = Math.min(255, Math.floor(tg + (255 - tg) * growthGlow * 0.5));
                  const bCol = Math.min(255, Math.floor(tb + (255 - tb) * growthGlow * 0.5));
                  color = `rgba(${rCol}, ${gCol}, ${bCol}, ${hoverOpacity})`;
                } else {
                  const rCol = Math.max(0, Math.floor(tr * (1.0 - growthGlow * 0.25)));
                  const gCol = Math.max(0, Math.floor(tg * (1.0 - growthGlow * 0.25)));
                  const bCol = Math.max(0, Math.floor(tb * (1.0 - growthGlow * 0.25)));
                  color = `rgba(${rCol}, ${gCol}, ${bCol}, ${hoverOpacity})`;
                }
              } else {
                color = `rgba(${tr}, ${tg}, ${tb}, ${activeOpacity})`;
              }
              ctx.fillStyle = color;
            }

            ctx.fillText(item.char, warpX, warpY);
          }
        });
      }

      // Shimmering cosmic ambient micro-particles
      const starCount = 10;
      ctx.fillStyle = isDark
        ? `rgba(${tr}, ${tg}, ${tb}, 0.08)`
        : `rgba(${tr}, ${tg}, ${tb}, 0.15)`;
      for (let i = 0; i < starCount; i++) {
        const starX = (Math.sin(t * 0.05 + i * 42.1) * 0.5 + 0.5) * width;
        const starY = (Math.cos(t * 0.03 + i * 23.4) * 0.5 + 0.5) * height;
        ctx.fillRect(starX, starY, 1.2, 1.2);
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animId);
    };
  }, [isInView, isLanded]);

  return (
    <div
      ref={containerRef}
      className={containerClassName || "absolute inset-0 pointer-events-auto overflow-hidden z-0"}
    >
      <canvas
        ref={canvasRef}
        className={`w-full h-full block transition-opacity duration-1000 ease-out ${
          canvasOpacity || (isLanded ? "opacity-95 md:opacity-100" : "opacity-0")
        }`}
      />
      {/* Vibe Ambient Glow overlays */}
      <div className={`absolute top-0 left-0 right-0 h-48 md:h-64 bg-gradient-to-b ${
        isDarkMode ? "from-black via-black/45" : "from-[#f4f4f5] via-[#f4f4f5]/45"
      } to-transparent pointer-events-none z-10 transition-colors duration-500`} />

      <div className={`absolute bottom-0 left-0 right-0 h-32 md:h-48 bg-gradient-to-t ${
        isDarkMode ? "from-black via-black/25" : "from-[#f4f4f5] via-[#f4f4f5]/25"
      } to-transparent pointer-events-none z-10 transition-colors duration-500`} />
    </div>
  );
};
