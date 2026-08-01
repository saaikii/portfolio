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
  const [isInView, setIsInView] = useState(false);
  const scrollProgressRef = useRef<number>(0);
  const targetScrollProgressRef = useRef<number>(0);

  // Passive window scroll & resize listener to track container scroll progress without RAF layout thrashing
  useEffect(() => {
    const updateScrollProgress = () => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight || 800;

      // Emergence starts when footer top enters lower viewport (0.95 * windowHeight)
      // and completes as user scrolls down through the footer section (0.05 * windowHeight)
      const startY = windowHeight * 0.95;
      const endY = windowHeight * 0.05;
      const totalDist = Math.max(100, startY - endY);

      const progress = (startY - rect.top) / totalDist;
      targetScrollProgressRef.current = Math.max(0, Math.min(1.0, progress));
    };

    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress, { passive: true });
    updateScrollProgress();

    return () => {
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
    };
  }, [isInView]);

  // Screen intersection check to pause execution off-screen with wide margin for instant emergence
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      {
        rootMargin: "450px 0px 450px 0px",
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

    if (!isInView) {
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
    const fpsInterval = 1000 / 60; // 60 FPS for ultra-smooth rendering and motion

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

      // Smoothly interpolate scroll progress for liquid motion without frame drops
      scrollProgressRef.current += (targetScrollProgressRef.current - scrollProgressRef.current) * 0.12;
      const scrollProgress = scrollProgressRef.current;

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

      let currentFillStyle = "";
      let currentFont = "";

      const setFillStyle = (style: string) => {
        if (style !== currentFillStyle) {
          ctx.fillStyle = style;
          currentFillStyle = style;
        }
      };

      const setFont = (fontStr: string) => {
        if (fontStr !== currentFont) {
          ctx.font = fontStr;
          currentFont = fontStr;
        }
      };

      const fontMain = `bold ${finalFontSize.toFixed(1)}px system-ui, -apple-system, sans-serif`;
      setFont(fontMain);
      ctx.textBaseline = "top";

      const radiusSq = m.radius * m.radius;

      activeChars.forEach((item, idx) => {
        const originalPx = startX + (item.col - minCol) * cw;
        const originalPy = startY + (item.row - minRow) * ch;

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

        const activeOpacity = isDark
          ? (isPreview ? 0.95 : 0.55 + (1.0 - item.v) * 0.40)
          : (isPreview ? 0.95 : 0.65 + (1.0 - item.v) * 0.30);

        if (activeTrail > 0.02) {
          // High-fidelity block cell background highlight trail
          const trailAlphaStr = activeTrail.toFixed(2);
          setFillStyle(`rgba(${tr}, ${tg}, ${tb}, ${trailAlphaStr})`);
          ctx.fillRect((warpX - 0.5) | 0, warpY | 0, (cw + 1) | 0, ch | 0);

          // Draw the character on top of the block in its flat negative cutout color (the background color)
          setFillStyle(isDark ? `rgba(0, 0, 0, ${trailAlphaStr})` : `rgba(255, 255, 255, ${trailAlphaStr})`);
        } else {
          const roundedOp = (Math.round(activeOpacity * 40) / 40).toFixed(2);
          setFillStyle(`rgba(${tr}, ${tg}, ${tb}, ${roundedOp})`);
        }

        ctx.fillText(item.char, (warpX + 0.5) | 0, (warpY + 0.5) | 0);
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
        // Smoothstep curve for natural, cinematic scroll-driven emergence
        const easedSideProgress = scrollProgress * scrollProgress * (3.0 - 2.0 * scrollProgress);
        const emergenceOpacity = Math.min(1.0, scrollProgress * 1.8);

        // Offsets to emerge smoothly from outer screen edges as you scroll down
        const leftSideSlideX = -(leftStartX + artW2 + 90) * (1.0 - easedSideProgress);
        const rightSideSlideX = (width - rightStartX + 90) * (1.0 - easedSideProgress);
        const sideRiseOffset = 20.0 * (1.0 - easedSideProgress);

        // Draw Left small rose
        const fontSide = `bold ${finalFontSize2.toFixed(1)}px system-ui, -apple-system, sans-serif`;
        setFont(fontSide);

        activeChars2.forEach((item, idx) => {
          const originalPx = leftStartX + leftSideSlideX + (item.col - minCol2) * cw2;
          const originalPy = sideStartY + (item.row - minRow2) * ch2 + sideRiseOffset;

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

          const activeOpacity = (isDark
            ? (isPreview ? 0.95 : 0.45 + (1.0 - item.v) * 0.35)
            : (isPreview ? 0.95 : 0.55 + (1.0 - item.v) * 0.25)) * emergenceOpacity;

          if (activeTrail > 0.02) {
            const trailAlphaStr = activeTrail.toFixed(2);
            setFillStyle(`rgba(${tr}, ${tg}, ${tb}, ${trailAlphaStr})`);
            ctx.fillRect((warpX - 0.5) | 0, warpY | 0, (cw2 + 1) | 0, ch2 | 0);

            setFillStyle(isDark ? `rgba(0, 0, 0, ${trailAlphaStr})` : `rgba(255, 255, 255, ${trailAlphaStr})`);
          } else {
            const roundedOp = (Math.round(activeOpacity * 40) / 40).toFixed(2);
            setFillStyle(`rgba(${tr}, ${tg}, ${tb}, ${roundedOp})`);
          }

          ctx.fillText(item.char, (warpX + 0.5) | 0, (warpY + 0.5) | 0);
        });

        // Draw Right small rose
        activeChars2.forEach((item, idx) => {
          const originalPx = rightStartX + rightSideSlideX + (item.col - minCol2) * cw2;
          const originalPy = sideStartY + (item.row - minRow2) * ch2 + sideRiseOffset;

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

          const activeOpacity = (isDark
            ? (isPreview ? 0.95 : 0.45 + (1.0 - item.v) * 0.35)
            : (isPreview ? 0.95 : 0.55 + (1.0 - item.v) * 0.25)) * emergenceOpacity;

          if (activeTrail > 0.02) {
            const trailAlphaStr = activeTrail.toFixed(2);
            setFillStyle(`rgba(${tr}, ${tg}, ${tb}, ${trailAlphaStr})`);
            ctx.fillRect((warpX - 0.5) | 0, warpY | 0, (cw2 + 1) | 0, ch2 | 0);

            setFillStyle(isDark ? `rgba(0, 0, 0, ${trailAlphaStr})` : `rgba(255, 255, 255, ${trailAlphaStr})`);
          } else {
            const roundedOp = (Math.round(activeOpacity * 40) / 40).toFixed(2);
            setFillStyle(`rgba(${tr}, ${tg}, ${tb}, ${roundedOp})`);
          }

          ctx.fillText(item.char, (warpX + 0.5) | 0, (warpY + 0.5) | 0);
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
  }, [isInView]);

  return (
    <div
      ref={containerRef}
      className={containerClassName || "absolute inset-0 pointer-events-auto overflow-hidden z-0"}
    >
      <canvas
        ref={canvasRef}
        className={`w-full h-full block ${
          canvasOpacity || "opacity-95 md:opacity-100"
        }`}
      />
    </div>
  );
};
