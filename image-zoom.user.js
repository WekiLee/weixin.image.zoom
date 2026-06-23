// ==UserScript==
// @name         微信公众号文章图片放大
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  点击微信公众号文章（mp.weixin.qq.com）中的图片以将其放大，再次点击或点击空白处可关闭。
// @author       WekiLee
// @match        https://mp.weixin.qq.com/*
// @grant        none
// @license      MIT
// ==/UserScript==

(function() {
    'use strict';

    // 创建并注入样式
    const style = document.createElement('style');
    style.textContent = `
        .gemini-image-zoom-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.75);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 99999;
            cursor: zoom-out;
            transition: background-color 0.3s ease;
        }

        .gemini-image-zoom-overlay img {
            max-width: 90vw;
            max-height: 90vh;
            object-fit: contain;
            cursor: grab;
            border-radius: 8px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            transition: transform 0.2s ease-out; /* 平滑缩放过渡 */
        }
    `;
    document.head.appendChild(style);

    // 创建图片放大覆盖层
    function createImageOverlay(src) {
        const overlay = document.createElement('div');
        overlay.className = 'gemini-image-zoom-overlay';

        const img = document.createElement('img');
        img.src = src;

        let scale = 1;
        img.style.transform = 'scale(1)';

        // 添加滚轮缩放事件
        img.addEventListener('wheel', (e) => {
            // 阻止页面滚动
            e.preventDefault();
            // 阻止事件冒泡到父元素（overlay），防止关闭
            e.stopPropagation();

            // 根据滚轮方向调整缩放比例
            const delta = e.deltaY > 0 ? -0.1 : 0.1;
            scale = Math.max(0.2, scale + delta); // 最小缩放比例为0.2

            img.style.transform = `scale(${scale})`;
        });

        overlay.appendChild(img);

        // 点击覆盖层背景关闭
        overlay.addEventListener('click', () => {
            overlay.remove();
        });

        // 点击图片本身不会关闭 (因为事件冒泡已被阻止)
        img.addEventListener('click', (e) => {
            e.stopPropagation();
        });


        document.body.appendChild(overlay);
    }

    // 在整个文档上监听点击事件
    document.addEventListener('click', (event) => {
        // 确保点击的是一个图片（IMG标签），并且不是已经在放大层里的图片
        if (event.target.tagName === 'IMG' && !event.target.closest('.gemini-image-zoom-overlay')) {
            // 阻止默认的点击行为，以防万一
            event.preventDefault();
            
            // 获取图片的源地址并创建放大覆盖层
            const imageSrc = event.target.src;
            if (imageSrc) {
                createImageOverlay(imageSrc);
            }
        }
    }, true); // 使用捕获阶段以确保能覆盖页面上可能存在的其他点击事件

})();
