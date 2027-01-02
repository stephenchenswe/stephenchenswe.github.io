export const keycap=(w,k)=>(w.bindings?.[k==='Space'?k:'Key'+k]||k).replace(/^Key|^Digit/,'').replace('ShiftLeft','Shift');
