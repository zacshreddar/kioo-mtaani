/**
 * Pictures the jigsaw can serve up. Each visit picks one at random (never the
 * same one twice in a row). To add more, drop a landscape JPEG in
 * public/puzzles/ — about 1600x1280 is ideal — and list it here.
 */
export type PuzzleImage = {
  src: string;
  title: string;
  credit: string;
};

export const PUZZLES: PuzzleImage[] = [
  { src: "/puzzles/wangari.jpg", title: "Wangari Maathai", credit: "AI Illustration" },
  { src: "/puzzles/kimathi.jpg", title: "Dedan Kimathi", credit: "AI Illustration" },
  { src: "/puzzles/moi.jpg", title: "Daniel arap Moi", credit: "AI Illustration" },
  { src: "/puzzles/kipchoge.jpg", title: "Eliud Kipchoge", credit: "AI Illustration" },
  { src: "/puzzles/raila.jpg", title: "Raila Odinga", credit: "AI Illustration" },
];
