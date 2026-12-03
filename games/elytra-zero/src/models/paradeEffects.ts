import { createVoxelGeometry } from '@shared/voxel/meshBuilder';

// Top-down silhouettes face negative Z. Raised accents keep the outlines legible in flight.
const shapes = {
  rex: ['..ataa..','..aaaa..','..aaat..','...aa...','.aaaaa..','..aaaat.','.aaaaa..','.aa.aa..','....aa..','.....aa.'],
  pterosaur: ['....t....','....a....','....a....','ta.aaa.at','.aaaaaaa.','..aaaaa..','...tat...','....a....'],
  mosasaur: ['...aa...','..ataa..','..aaaa..','taaaaat.','.aaaaa..','...aaa..','....aa..','.....aa.','....ta..'],
  dragon: ['.t..t...','.aaaa...','.atta...','...aa...','....aa..','.....at.','....aa..','..aaa...','.at.....','..aa....','...t....'],
  ankylosaur: ['...aa...','..aaaa..','.taatat.','aattttaa','.ataata.','aaataaaa','...aa...','....aa..','.....tt.','.....tt.'],
  raptor: ['..taa..','..aaa..','...a...','..aaaa.','...aa..','..aaa..','.ta.aa.','.....aa'],
  spine: ['..t..','..t..','.ata.','.aaa.','..a..'],
  envelope: ['aaaaaaa','attaata','aaattaa','aaatbaa','aaaaaaa'],
  goldBread: ['..ttt..','.taaat.','taataat','tatatat','taataat','.taaat.','..ttt..'],
};
function stamp(rows: string[], hide: string, accent: string, size = 0.17) {
  return createVoxelGeometry((b) => {
    rows.forEach((row, z) => {
      for (let x = 0; x < row.length; x++) {
        const cell = row[x];
        if (cell === '.') continue;
        b.boxCenter((x - (row.length - 1) / 2) * size, 0, (z - (rows.length - 1) / 2) * size,
          size, cell === 'a' ? 0.19 : 0.29, size, cell === 'a' ? hide : accent);
      }
    });
  });
}
export function createParadeEffects() {
  return {
    rex: stamp(shapes.rex, '#e75a46', '#ffcb8e'),
    pterosaur: stamp(shapes.pterosaur, '#548fe4', '#a9faff'),
    mosasaur: stamp(shapes.mosasaur, '#18859e', '#80f4e3'),
    dragon: stamp(shapes.dragon, '#ffb841', '#ffed91', 0.32),
    ankylosaur: stamp(shapes.ankylosaur, '#aa713d', '#ffcd80'),
    raptor: stamp(shapes.raptor, '#84c457', '#ebfbb0', 0.14),
    spine: stamp(shapes.spine, '#ae72ca', '#ffecb9', 0.12),
    envelope: stamp(shapes.envelope, '#dc343c', '#ffc956'),
    goldBread: stamp(shapes.goldBread, '#f5ab31', '#fff095'),
  };
}
