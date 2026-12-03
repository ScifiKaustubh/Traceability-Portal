// import React, { useState } from 'react';
// import { Scale, ArrowRight } from 'lucide-react';

// const HelloWorld = () => {
//   // Sample data - replace with your actual die data
//   const [dieData] = useState([
//     {
//       dieNumber: 'DIE-001',
//       cutWeight: 45.2,
//       burrWeight: 3.8,
//       netWeight: 38.5,
//       grossWeight: 49.0,
//       flashSlugWeight: 2.1,
//       endPieceWeight: 1.4
//     },
//     {
//       dieNumber: 'DIE-002',
//       cutWeight: 52.3,
//       burrWeight: 4.2,
//       netWeight: 44.1,
//       grossWeight: 56.5,
//       flashSlugWeight: 2.5,
//       endPieceWeight: 1.7
//     },
//     {
//       dieNumber: 'DIE-003',
//       cutWeight: 38.7,
//       burrWeight: 2.9,
//       netWeight: 33.2,
//       grossWeight: 41.6,
//       flashSlugWeight: 1.8,
//       endPieceWeight: 1.2
//     },
//     {
//       dieNumber: 'DIE-004',
//       cutWeight: 61.5,
//       burrWeight: 5.1,
//       netWeight: 52.8,
//       grossWeight: 66.6,
//       flashSlugWeight: 3.2,
//       endPieceWeight: 2.0
//     },
//     {
//       dieNumber: 'DIE-005',
//       cutWeight: 47.8,
//       burrWeight: 3.5,
//       netWeight: 41.2,
//       grossWeight: 51.3,
//       flashSlugWeight: 2.3,
//       endPieceWeight: 1.5
//     }
//   ]);

//   const [hoveredDie, setHoveredDie] = useState(null);
//   const [hoveredSection, setHoveredSection] = useState(null);

//   // Calculate percentages for visual representation
//   const getBarSections = (die) => {
//     const total = die.grossWeight;
//     return [
//       {
//         name: 'End Piece',
//         weight: die.endPieceWeight,
//         percentage: (die.endPieceWeight / total) * 100,
//         color: 'from-purple-600 to-purple-500',
//         bgColor: 'bg-purple-500',
//         textColor: 'text-purple-400',
//         icon: '📦'
//       },
//       {
//         name: 'Flash/Slug',
//         weight: die.flashSlugWeight,
//         percentage: (die.flashSlugWeight / total) * 100,
//         color: 'from-red-600 to-red-500',
//         bgColor: 'bg-red-500',
//         textColor: 'text-red-400',
//         icon: '⚠️'
//       },
//       {
//         name: 'Burr',
//         weight: die.burrWeight,
//         percentage: (die.burrWeight / total) * 100,
//         color: 'from-orange-600 to-orange-500',
//         bgColor: 'bg-orange-500',
//         textColor: 'text-orange-400',
//         icon: '🔸'
//       },
//       {
//         name: 'Net Weight',
//         weight: die.netWeight,
//         percentage: (die.netWeight / total) * 100,
//         color: 'from-green-600 to-green-400',
//         bgColor: 'bg-green-500',
//         textColor: 'text-green-400',
//         icon: '✓',
//         isMain: true
//       }
//     ];
//   };

//   const HorizontalBarVisualization = ({ die, index }) => {
//     const sections = getBarSections(die);
//     const isHovered = hoveredDie === die.dieNumber;
    
//     return (
//       <div 
//         className={`relative transition-all duration-300 ${isHovered ? 'scale-105 z-10' : ''}`}
//         onMouseEnter={() => setHoveredDie(die.dieNumber)}
//         onMouseLeave={() => setHoveredDie(null)}
//       >
//         <div className={`bg-slate-800/50 rounded-xl p-6 border-2 transition-all ${
//           isHovered ? 'border-cyan-500 shadow-xl shadow-cyan-500/20' : 'border-slate-700/50'
//         }`}>
//           {/* Die Header */}
//           <div className="flex items-center justify-between mb-4">
//             <div className="flex items-center gap-3">
//               <div className={`w-10 h-10 rounded-lg ${sections[3].bgColor} flex items-center justify-center text-white font-bold`}>
//                 {index + 1}
//               </div>
//               <div>
//                 <h3 className="text-xl font-bold text-white">{die.dieNumber}</h3>
//                 <p className="text-slate-400 text-sm">Gross: {die.grossWeight} kg | Cut: {die.cutWeight} kg</p>
//               </div>
//             </div>
//             <div className="text-right">
//               <p className="text-slate-400 text-xs">Net Efficiency</p>
//               <p className="text-green-400 text-2xl font-bold">
//                 {((die.netWeight / die.grossWeight) * 100).toFixed(1)}%
//               </p>
//             </div>
//           </div>

//           {/* Horizontal Bar */}
//           <div className="relative">
//             <div className="relative h-24 bg-slate-900/50 rounded-lg border-2 border-slate-600 overflow-hidden shadow-inner">
//               {/* Stacked sections from left to right */}
//               <div className="absolute left-0 top-0 bottom-0 flex">
//                 {sections.map((section, idx) => (
//                   <div
//                     key={idx}
//                     className={`relative transition-all duration-300 cursor-pointer ${
//                       hoveredSection === `${die.dieNumber}-${section.name}` ? 'brightness-125' : ''
//                     }`}
//                     style={{ width: `${section.percentage}%` }}
//                     onMouseEnter={() => setHoveredSection(`${die.dieNumber}-${section.name}`)}
//                     onMouseLeave={() => setHoveredSection(null)}
//                   >
//                     <div className={`w-full h-full bg-gradient-to-r ${section.color} ${
//                       section.isMain ? 'border-l-4 border-white/30' : 'border-l-2 border-white/10'
//                     } flex items-center justify-center`}>
//                       {/* Weight Label on Bar - Show only if space available */}
//                       {section.percentage > 8 && (
//                         <div className="text-center px-2">
//                           <div className="text-2xl mb-1">{section.icon}</div>
//                           <div className="text-white font-bold text-sm drop-shadow-lg">
//                             {section.weight} kg
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 ))}
//               </div>

//               {/* Scale markers */}
//               <div className="absolute left-0 right-0 bottom-0 top-0 pointer-events-none">
//                 {[0, 25, 50, 75, 100].map((mark) => (
//                   <div
//                     key={mark}
//                     className="absolute top-0 bottom-0 border-l border-white/5"
//                     style={{ left: `${mark}%` }}
//                   />
//                 ))}
//               </div>
//             </div>

//             {/* Weight scale below bar */}
//             <div className="flex justify-between mt-2 px-1">
//               <span className="text-slate-500 text-xs">0 kg</span>
//               <span className="text-slate-500 text-xs">{(die.grossWeight / 4).toFixed(1)} kg</span>
//               <span className="text-slate-500 text-xs">{(die.grossWeight / 2).toFixed(1)} kg</span>
//               <span className="text-slate-500 text-xs">{(die.grossWeight * 3 / 4).toFixed(1)} kg</span>
//               <span className="text-slate-500 text-xs">{die.grossWeight} kg</span>
//             </div>
//           </div>

//           {/* Detailed breakdown below bar */}
//           <div className="mt-4 grid grid-cols-4 gap-2">
//             {sections.map((section, idx) => (
//               <div
//                 key={idx}
//                 className={`p-2 rounded-lg border transition-all cursor-pointer ${
//                   hoveredSection === `${die.dieNumber}-${section.name}`
//                     ? 'border-white bg-slate-700/50 scale-105'
//                     : 'border-slate-700/50 bg-slate-800/30'
//                 }`}
//                 onMouseEnter={() => setHoveredSection(`${die.dieNumber}-${section.name}`)}
//                 onMouseLeave={() => setHoveredSection(null)}
//               >
//                 <div className="flex items-center gap-2 mb-1">
//                   <div className={`w-3 h-3 rounded ${section.bgColor}`}></div>
//                   <span className="text-white font-semibold text-xs">{section.name}</span>
//                 </div>
//                 <p className={`${section.textColor} font-bold text-sm`}>{section.weight} kg</p>
//                 <p className="text-slate-500 text-xs">{section.percentage.toFixed(1)}%</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     );
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
//       {/* Header */}
//       <div className="mb-8">
//         <div className="flex items-center gap-3 mb-2">
//           <Scale className="w-10 h-10 text-cyan-400" />
//           <h1 className="text-4xl font-bold text-white">Die Weights Visualization</h1>
//         </div>
//         <p className="text-slate-400 text-lg ml-13">Horizontal bar representation showing weight distribution across all dies</p>
//       </div>

//       {/* Legend */}
//       <div className="mb-6 bg-slate-800/30 backdrop-blur-sm rounded-xl p-6 border border-slate-700/50">
//         <div className="flex items-center gap-2 mb-4">
//           <ArrowRight className="w-5 h-5 text-cyan-400" />
//           <h3 className="text-white font-semibold">Weight Categories</h3>
//         </div>
//         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//           <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg">
//             <div className="w-8 h-8 rounded bg-purple-500 flex items-center justify-center">📦</div>
//             <div>
//               <p className="text-white font-semibold text-sm">End Piece</p>
//               <p className="text-slate-400 text-xs">Material from ends</p>
//             </div>
//           </div>
//           <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg">
//             <div className="w-8 h-8 rounded bg-red-500 flex items-center justify-center">⚠️</div>
//             <div>
//               <p className="text-white font-semibold text-sm">Flash/Slug</p>
//               <p className="text-slate-400 text-xs">Excess material</p>
//             </div>
//           </div>
//           <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg">
//             <div className="w-8 h-8 rounded bg-orange-500 flex items-center justify-center">🔸</div>
//             <div>
//               <p className="text-white font-semibold text-sm">Burr Weight</p>
//               <p className="text-slate-400 text-xs">Material waste</p>
//             </div>
//           </div>
//           <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg">
//             <div className="w-8 h-8 rounded bg-green-500 flex items-center justify-center">✓</div>
//             <div>
//               <p className="text-white font-semibold text-sm">Net Weight</p>
//               <p className="text-slate-400 text-xs">Usable material</p>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* All Dies Horizontal Bars */}
//       <div className="space-y-4">
//         {dieData.map((die, index) => (
//           <HorizontalBarVisualization key={die.dieNumber} die={die} index={index} />
//         ))}
//       </div>

//       {/* Summary Statistics */}
//       <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
//         <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 border-2 border-green-500/50 rounded-xl p-6">
//           <h4 className="text-green-400 font-semibold mb-2 flex items-center gap-2">
//             <span className="text-2xl">✓</span>
//             Total Net Weight
//           </h4>
//           <p className="text-white text-3xl font-bold">
//             {dieData.reduce((sum, die) => sum + die.netWeight, 0).toFixed(1)} kg
//           </p>
//           <p className="text-green-300 text-sm mt-1">Usable material across all dies</p>
//         </div>

//         <div className="bg-gradient-to-br from-orange-500/20 to-red-600/20 border-2 border-orange-500/50 rounded-xl p-6">
//           <h4 className="text-orange-400 font-semibold mb-2 flex items-center gap-2">
//             <span className="text-2xl">⚠️</span>
//             Total Waste
//           </h4>
//           <p className="text-white text-3xl font-bold">
//             {dieData.reduce((sum, die) => sum + die.burrWeight + die.flashSlugWeight + die.endPieceWeight, 0).toFixed(1)} kg
//           </p>
//           <p className="text-orange-300 text-sm mt-1">Combined waste material</p>
//         </div>

//         <div className="bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border-2 border-cyan-500/50 rounded-xl p-6">
//           <h4 className="text-cyan-400 font-semibold mb-2 flex items-center gap-2">
//             <span className="text-2xl">⚖️</span>
//             Average Efficiency
//           </h4>
//           <p className="text-white text-3xl font-bold">
//             {(dieData.reduce((sum, die) => sum + (die.netWeight / die.grossWeight * 100), 0) / dieData.length).toFixed(1)}%
//           </p>
//           <p className="text-cyan-300 text-sm mt-1">Mean efficiency across all dies</p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default HelloWorld;