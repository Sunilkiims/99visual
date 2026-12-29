import VideoPreview from "@/app/components/VideoPreview";

export default function AnimationVideo() {
  return (
    <VideoPreview
      src="/videos/animation.mp4"
      poster="/videos/thumbnails/animation.jpg"
      posterAlt="Rendered high-rise tower at dusk from the architectural animation video"
      label="Architectural animation and motion visualization preview"
      watchHref="/videos/animation-motion-visualization"
    />
  );
}
