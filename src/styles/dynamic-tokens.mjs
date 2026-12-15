export const dynamicTokens=Object.freeze({radius:16,gap:6,touch:48,digitWidth:48,digitHeight:72,digitSize:46});
export function dynamicColors(color){
  return {face:color.field,edge:color.line,ink:color.ink,hinge:color.bg,accent:color.accent,muted:color.muted};
}
