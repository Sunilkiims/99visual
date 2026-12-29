import VideoPreview from "@/app/components/VideoPreview";

export default function Marketing() {
  return (
    <VideoPreview
      src="/videos/marketing.mp4"
      poster="/videos/thumbnails/marketing.jpg"
      posterAlt="Social media and display ad mockups from the marketing visualization demo video"
      label="Visualization assets for digital marketing preview"
      watchHref="/videos/marketing-visualization-demo"
    />
  );
}
