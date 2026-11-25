import React from "react";

interface PixelSocialIconProps {
  className?: string;
}

export const PixelLinkedInIcon: React.FC<PixelSocialIconProps> = ({
  className = "w-[22px] h-[22px] sm:w-[24px] sm:h-[24px]",
}) => (
  <svg
    viewBox="0 0 16 16"
    fill="currentColor"
    shapeRendering="crispEdges"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Subtle 1px 16-bit drop shadow */}
    <g opacity={0.22} transform="translate(1, 1)">
      <rect x="2" y="2" width="2" height="2" />
      <rect x="2" y="5" width="2" height="9" />
      <rect x="6" y="5" width="2" height="9" />
      <rect x="8" y="6" width="1" height="2" />
      <rect x="9" y="5" width="3" height="2" />
      <rect x="12" y="6" width="1" height="2" />
      <rect x="12" y="7" width="2" height="7" />
    </g>
    {/* 'i' dot & stem */}
    <rect x="2" y="2" width="2" height="2" />
    <rect x="2" y="5" width="2" height="9" />
    {/* 'n' stems & arch */}
    <rect x="6" y="5" width="2" height="9" />
    <rect x="8" y="6" width="1" height="2" />
    <rect x="9" y="5" width="3" height="2" />
    <rect x="12" y="6" width="1" height="2" />
    <rect x="12" y="7" width="2" height="7" />
  </svg>
);

export const PixelGitHubIcon: React.FC<PixelSocialIconProps> = ({
  className = "w-[22px] h-[22px] sm:w-[24px] sm:h-[24px]",
}) => (
  <svg
    viewBox="0 0 16 16"
    fill="currentColor"
    shapeRendering="crispEdges"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Subtle 1px 16-bit drop shadow */}
    <g opacity={0.22} transform="translate(1, 1)">
      <rect x="3" y="2" width="2" height="2" />
      <rect x="11" y="2" width="2" height="2" />
      <rect x="4" y="3" width="8" height="1" />
      <rect x="3" y="4" width="10" height="5" />
      <rect x="2" y="5" width="12" height="3" />
      <rect x="4" y="9" width="8" height="1" />
      <rect x="2" y="10" width="2" height="1" />
      <rect x="5" y="10" width="6" height="1" />
      <rect x="3" y="11" width="8" height="1" />
      <rect x="4" y="12" width="3" height="1" />
      <rect x="9" y="12" width="2" height="1" />
      <rect x="5" y="13" width="2" height="1" />
      <rect x="9" y="13" width="2" height="1" />
    </g>
    {/* Octocat ears & head */}
    <rect x="3" y="2" width="2" height="2" />
    <rect x="11" y="2" width="2" height="2" />
    <rect x="4" y="3" width="8" height="1" />
    <rect x="3" y="4" width="10" height="5" />
    <rect x="2" y="5" width="12" height="3" />
    <rect x="4" y="9" width="8" height="1" />
    {/* Tail & torso legs */}
    <rect x="2" y="10" width="2" height="1" />
    <rect x="5" y="10" width="6" height="1" />
    <rect x="3" y="11" width="8" height="1" />
    <rect x="4" y="12" width="3" height="1" />
    <rect x="9" y="12" width="2" height="1" />
    <rect x="5" y="13" width="2" height="1" />
    <rect x="9" y="13" width="2" height="1" />
  </svg>
);

export const PixelFacebookIcon: React.FC<PixelSocialIconProps> = ({
  className = "w-[22px] h-[22px] sm:w-[24px] sm:h-[24px]",
}) => (
  <svg
    viewBox="0 0 16 16"
    fill="currentColor"
    shapeRendering="crispEdges"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Subtle 1px 16-bit drop shadow */}
    <g opacity={0.22} transform="translate(1, 1)">
      <rect x="8" y="2" width="4" height="2" />
      <rect x="7" y="3" width="2" height="11" />
      <rect x="4" y="7" width="8" height="2" />
    </g>
    <rect x="8" y="2" width="4" height="2" />
    <rect x="7" y="3" width="2" height="11" />
    <rect x="4" y="7" width="8" height="2" />
  </svg>
);

export const PixelXIcon: React.FC<PixelSocialIconProps> = ({
  className = "w-[22px] h-[22px] sm:w-[24px] sm:h-[24px]",
}) => (
  <svg
    viewBox="0 0 16 16"
    fill="currentColor"
    shapeRendering="crispEdges"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Subtle 1px 16-bit drop shadow */}
    <g opacity={0.22} transform="translate(1, 1)">
      <rect x="2" y="2" width="4" height="1" />
      <rect x="12" y="2" width="2" height="1" />
      <rect x="3" y="3" width="1" height="1" />
      <rect x="5" y="3" width="1" height="1" />
      <rect x="11" y="3" width="2" height="1" />
      <rect x="3" y="4" width="1" height="1" />
      <rect x="6" y="4" width="1" height="1" />
      <rect x="10" y="4" width="2" height="1" />
      <rect x="4" y="5" width="1" height="1" />
      <rect x="7" y="5" width="1" height="1" />
      <rect x="9" y="5" width="2" height="1" />
      <rect x="5" y="6" width="1" height="1" />
      <rect x="8" y="6" width="2" height="1" />
      <rect x="6" y="7" width="4" height="1" />
      <rect x="6" y="8" width="2" height="1" />
      <rect x="9" y="8" width="1" height="1" />
      <rect x="5" y="9" width="2" height="1" />
      <rect x="8" y="9" width="1" height="1" />
      <rect x="10" y="9" width="1" height="1" />
      <rect x="4" y="10" width="2" height="1" />
      <rect x="9" y="10" width="1" height="1" />
      <rect x="11" y="10" width="1" height="1" />
      <rect x="3" y="11" width="2" height="1" />
      <rect x="10" y="11" width="1" height="1" />
      <rect x="12" y="11" width="1" height="1" />
      <rect x="2" y="12" width="2" height="1" />
      <rect x="10" y="12" width="1" height="1" />
      <rect x="12" y="12" width="1" height="1" />
      <rect x="2" y="13" width="2" height="1" />
      <rect x="10" y="13" width="4" height="1" />
    </g>
    {/* Crisp pixel X mark */}
    <rect x="2" y="2" width="4" height="1" />
    <rect x="12" y="2" width="2" height="1" />
    <rect x="3" y="3" width="1" height="1" />
    <rect x="5" y="3" width="1" height="1" />
    <rect x="11" y="3" width="2" height="1" />
    <rect x="3" y="4" width="1" height="1" />
    <rect x="6" y="4" width="1" height="1" />
    <rect x="10" y="4" width="2" height="1" />
    <rect x="4" y="5" width="1" height="1" />
    <rect x="7" y="5" width="1" height="1" />
    <rect x="9" y="5" width="2" height="1" />
    <rect x="5" y="6" width="1" height="1" />
    <rect x="8" y="6" width="2" height="1" />
    <rect x="6" y="7" width="4" height="1" />
    <rect x="6" y="8" width="2" height="1" />
    <rect x="9" y="8" width="1" height="1" />
    <rect x="5" y="9" width="2" height="1" />
    <rect x="8" y="9" width="1" height="1" />
    <rect x="10" y="9" width="1" height="1" />
    <rect x="4" y="10" width="2" height="1" />
    <rect x="9" y="10" width="1" height="1" />
    <rect x="11" y="10" width="1" height="1" />
    <rect x="3" y="11" width="2" height="1" />
    <rect x="10" y="11" width="1" height="1" />
    <rect x="12" y="11" width="1" height="1" />
    <rect x="2" y="12" width="2" height="1" />
    <rect x="10" y="12" width="1" height="1" />
    <rect x="12" y="12" width="1" height="1" />
    <rect x="2" y="13" width="2" height="1" />
    <rect x="10" y="13" width="4" height="1" />
  </svg>
);
