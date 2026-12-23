/**
 * 行内样式的 px 转 vw。
 *
 * postcss-mobile-forever 只处理 CSS 文件里的 px，`:style` 绑定的值不会经过它，
 * 需要手动用本函数转换，才能和样式表里的尺寸保持同一套适配规则。
 *
 * 下面两个常量必须与 postcss.config.ts 中的 viewportWidth、maxDisplayWidth 保持一致，
 * 修改设计稿宽度或最大显示宽度时两边要一起改。
 *
 * 转换后的结果在超过最大宽度时不再继续放大，例如 vw(16) => 'min(4.267vw, 25.6px)'，
 * 负值用 max() 限制，避免负方向上超出设计稿比例。
 *
 * 用法：
 *   <div :style="{ marginTop: vw(16) }" />
 *
 * 代码改编自 scale-view：https://github.com/wswmsword/scale-view
 */

import { round } from 'lodash-es'

// 理想宽度，设计稿的宽度
const idealWidth = 375

// 表示伸缩视图的最大宽度
const maxWidth = 600

/**
 * 把设计稿上的 px 转成受最大宽度限制的 vw 表达式，用于行内样式。
 * @param n 设计稿上的 px 值，支持负数
 */
export default function vw(n: number) {
  if (n === 0)
    return n

  const vwN = round(n * 100 / idealWidth, 3)
  const maxN = round(n * maxWidth / idealWidth, 3)
  const cssF = n > 0 ? 'min' : 'max'
  return `${cssF}(${vwN}vw, ${maxN}px)`
}
