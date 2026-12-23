// 首頁插圖裡三隻 3D 角色的圖檔和位置，數字由打包影片的腳本算出來

/** 插圖座標，三層 SVG 的 viewBox 和 canvas 都用這個範圍 */
export const SCENE = { x: 70, y: 150, width: 1010, height: 1080 };

type Box = { x: number; y: number; width: number; height: number };
/** atlas：在影片裡的位置（像素）；scene：在插圖裡的位置 */
export type Character = { still: string; atlas: Box; scene: Box };

/** 影片上半是顏色、下半是透明度；width/height 是半張畫面的大小 */
export const ATLAS = { src: '/mascot/3d/characters.mp4', width: 928, height: 816 };

export const BEAR: Character = {
  still: '/mascot/3d/bear.webp',
  atlas: { x: 8, y: 8, width: 553, height: 800 },
  scene: { x: 269.3, y: 177.1, width: 712.5, height: 1030.7 },
};
export const FROG: Character = {
  still: '/mascot/3d/frog.webp',
  atlas: { x: 569, y: 8, width: 338, height: 378 },
  scene: { x: 864.8, y: 727.9, width: 186.7, height: 208.8 },
};
export const SEAL: Character = {
  still: '/mascot/3d/seal.webp',
  atlas: { x: 569, y: 394, width: 351, height: 324 },
  scene: { x: 62.0, y: 948.8, width: 280.8, height: 259.2 },
};
