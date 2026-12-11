import React,{createContext,useContext} from 'react';
import {defaultTheme,themeId,themes} from '../themes.mjs';
import {makeComponentStyles} from './components.styles.js';
import {makeShellStyles} from './app-shell.styles.js';
import {makeActivityStyles} from './daily-activity.styles.js';

const appearances=Object.fromEntries(Object.entries(themes).map(([id,color])=>[id,{
  color,styles:makeComponentStyles(color),shell:makeShellStyles(color),activity:makeActivityStyles(color),
}]));
export const getTheme=value=>appearances[themeId(value)];
const ThemeContext=createContext(getTheme(defaultTheme));

export function ThemeProvider({theme,children}) {
  return <ThemeContext.Provider value={getTheme(theme)}>{children}</ThemeContext.Provider>;
}
export const useTheme=()=>useContext(ThemeContext);
