import VideoPreview from "@/app/components/VideoPreview";

export default function VideoShowcase() {
  return (
    <VideoPreview
      src="/videos/flyover.mp4"
      poster="/videos/thumbnails/flyover.jpg"
      posterAlt="Rendered interior living room from the architectural flyover walkthrough video"
      label="Architectural walkthrough and flyover visualization preview"
      watchHref="/videos/walkthrough-flyover-visualization"
    />
  );
}
