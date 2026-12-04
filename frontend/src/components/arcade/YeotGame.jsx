import React, { useEffect, useState } from 'react';
import './YeotGame.css';

const STORAGE_KEY = 'dream-campus-yeot-game-v2';
const LEGACY_STORAGE_KEY = 'dream-campus-yeot-game-v1';

const LANDING_SPOTS = [
  { x: 29, y: 43, rotate: -16 },
  { x: 38, y: 51, rotate: 12 },
  { x: 47, y: 42, rotate: -8 },
  { x: 57, y: 50, rotate: 19 },
  { x: 67, y: 43, rotate: -13 },
  { x: 34, y: 61, rotate: 22 },
  { x: 45, y: 57, rotate: -19 },
  { x: 56, y: 61, rotate: 9 },
  { x: 68, y: 58, rotate: -5 },
  { x: 73, y: 49, rotate: 16 },
  { x: 25, y: 55, rotate: -10 },
  { x: 51, y: 37, rotate: 14 },
];

function getTodayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function readSavedGame() {
  const today = getTodayKey();
  const empty = { total: 0, today: 0, date: today, attached: [] };

  try {
    const current = window.localStorage.getItem(STORAGE_KEY);
    if (current) {
      const parsed = JSON.parse(current);
      return {
        total: Number.isFinite(parsed.total) ? Math.max(0, parsed.total) : 0,
        today: parsed.date === today && Number.isFinite(parsed.today) ? Math.max(0, parsed.today) : 0,
        date: today,
        attached: Array.isArray(parsed.attached)
          ? parsed.attached
              .filter((item) => item && (item.type === 'yeot' || item.type === 'ricecake'))
              .slice(-18)
          : [],
      };
    }

    // 이전 프로토타입의 누적 횟수는 보존하고, 새 버전의 교문 장식은 새로 시작함.
    const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy);
      return {
        ...empty,
        total: Number.isFinite(parsed.total) ? Math.max(0, parsed.total) : 0,
        today: parsed.date === today && Number.isFinite(parsed.today) ? Math.max(0, parsed.today) : 0,
      };
    }
  } catch (error) {
    console.warn('합격 기원 기록을 불러오지 못했어요.', error);
  }

  return empty;
}

function CandyGraphic({ type, small = false }) {
  if (type === 'ricecake') {
    return (
      <svg
        className={`yg-candy yg-candy-ricecake ${small ? 'yg-candy-small' : ''}`}
        viewBox="0 0 56 56"
        role="img"
        aria-label="하얀 찹쌀떡"
      >
        <defs>
          <radialGradient id="yg-rice-gradient" cx="35%" cy="25%" r="75%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#FFFDF9" />
            <stop offset="100%" stopColor="#EFECE4" />
          </radialGradient>
        </defs>
        <ellipse cx="28" cy="47" rx="17" ry="4" fill="#8C857B" opacity=".14" />
        <path d="M10 29 C9 18 17 9 28 8 C40 7 48 16 47 29 C46 41 39 48 28 48 C17 48 10 41 10 29Z" fill="url(#yg-rice-gradient)" stroke="#DFDBD2" strokeWidth="1.4" />
        <path d="M16 20 C19 13 26 11 32 12" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity=".95" />
        <g fill="#EAE6DC" opacity=".85">
          <circle cx="17" cy="31" r="1" /><circle cx="24" cy="18" r=".9" /><circle cx="37" cy="25" r="1" /><circle cx="32" cy="39" r=".9" /><circle cx="21" cy="40" r=".8" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      className={`yg-candy yg-candy-yeot ${small ? 'yg-candy-small' : ''}`}
      viewBox="0 0 120 38"
      role="img"
      aria-label="길쭉한 하얀 엿"
    >
      <defs>
        <linearGradient id="yg-yeot-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#FFFDF9" />
          <stop offset="100%" stopColor="#EDEAE1" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="31" rx="49" ry="4" fill="#8C857B" opacity=".13" />
      <path d="M10 18 C14 9 28 8 42 10 C57 7 75 9 89 10 C101 10 109 13 111 18 C109 24 100 28 88 27 C72 30 55 28 41 28 C26 29 14 26 10 18Z" fill="url(#yg-yeot-gradient)" stroke="#DFDBD2" strokeWidth="1.5" />
      <path d="M18 15 C35 11 55 14 70 13 C84 12 96 14 103 17" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity=".95" />
      <path d="M16 22 C31 25 42 22 54 23" fill="none" stroke="#E6E2D8" strokeWidth="1.1" strokeLinecap="round" opacity=".85" />
    </svg>
  );
}

function UniversityGate({ universityName }) {
  const displayName = universityName || '나의 목표 대학';
  const fontSize = displayName.length > 14 ? 17 : displayName.length > 9 ? 20 : 24;

  return (
    <svg className="yg-gate-art" viewBox="0 0 760 430" role="img" aria-label={`${displayName} 합격을 기원하는 DREAM CAMPUS 교문`}>
      <defs>
        <linearGradient id="yg-stone" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F2EFE8" />
          <stop offset="50%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EDEAE2" />
        </linearGradient>
        <linearGradient id="yg-sign" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FCFBF7" />
        </linearGradient>
        <linearGradient id="yg-sky-pastel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EAF4FF" />
          <stop offset="58%" stopColor="#FFFDF9" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <linearGradient id="yg-mountain-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DCE8F5" />
          <stop offset="100%" stopColor="#EEF4FA" />
        </linearGradient>
        <linearGradient id="yg-mountain-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#CFE3D6" />
          <stop offset="100%" stopColor="#E6F1EA" />
        </linearGradient>
      </defs>

      {/* 부드러운 파스텔 하늘과 앞마당 */}
      <rect width="760" height="430" fill="url(#yg-sky-pastel)" />

      {/* 교문 뒤 부드러운 파스텔 산 능선 */}
      <path
        d="M0 285 Q120 185 245 245 Q365 155 510 238 Q640 175 760 268 V340 H0Z"
        fill="url(#yg-mountain-back)"
      />
      <path
        d="M0 308 Q155 232 295 282 Q445 212 605 276 Q695 242 760 288 V340 H0Z"
        fill="url(#yg-mountain-front)"
      />

      <path d="M0 337 Q150 320 300 337 T600 332 T760 339 V430 H0Z" fill="#F6F7F3" />
      <path d="M285 430 Q340 349 380 342 Q420 349 475 430Z" fill="#ECEEE7" />
      <path d="M350 430 L380 347 L410 430" fill="none" stroke="#DCE0D6" strokeWidth="2" strokeDasharray="7 8" />

      {/* 몽글몽글 구름 & 부드러운 파스텔 햇님 */}
      <g fill="#FFFFFF" stroke="#E4ECF5" strokeWidth="1.4">
        <path d="M98 110 C98 99 107 92 118 94 C122 80 141 77 150 89 C163 85 176 94 176 106 C176 114 168 119 158 119 H114 C105 119 98 116 98 110Z" />
        <path d="M555 95 C555 85 564 79 574 81 C579 68 595 66 604 77 C617 73 629 82 629 93 C629 101 622 106 612 106 H572 C562 106 555 103 555 95Z" />
      </g>

      <g transform="translate(678, 76)">
        <circle cx="0" cy="0" r="34" fill="#FEF08A" opacity="0.35" />
        <circle cx="0" cy="0" r="22" fill="#FDE68A" stroke="#F5C26B" strokeWidth="2" />
        <circle cx="-6.5" cy="-2" r="2" fill="#8C6239" />
        <circle cx="6.5" cy="-2" r="2" fill="#8C6239" />
        <ellipse cx="-10" cy="3" rx="3.5" ry="2" fill="#FBCFE8" opacity="0.8" />
        <ellipse cx="10" cy="3" rx="3.5" ry="2" fill="#FBCFE8" opacity="0.8" />
        <path d="M -4 2.8 Q 0 6.8 4 2.8" fill="none" stroke="#8C6239" strokeWidth="1.9" strokeLinecap="round" />
      </g>

      {/* 양쪽 열매 달린 나무와 둥근 수풀 */}
      <g>
        <path d="M82 335 Q91 258 108 213" stroke="#A68B6E" strokeWidth="13" strokeLinecap="round" fill="none" />
        <path d="M106 255 L76 224 M103 277 L132 237" stroke="#A68B6E" strokeWidth="7" strokeLinecap="round" fill="none" />
        <circle cx="75" cy="215" r="35" fill="#C4D6C0" /><circle cx="111" cy="198" r="42" fill="#D2E0CD" /><circle cx="139" cy="225" r="30" fill="#B9CEB5" />
        {/* 왼쪽 나무 열매 */}
        <g stroke="#8C6239" strokeWidth="1.4">
          <circle cx="68" cy="208" r="5" fill="#F9B8CE" />
          <circle cx="96" cy="186" r="5.5" fill="#FDE68A" />
          <circle cx="123" cy="194" r="5" fill="#F9B8CE" />
          <circle cx="112" cy="218" r="5" fill="#FDE68A" />
          <circle cx="144" cy="222" r="4.8" fill="#F9B8CE" />
        </g>

        <path d="M670 335 Q660 259 645 213" stroke="#A68B6E" strokeWidth="13" strokeLinecap="round" fill="none" />
        <path d="M648 255 L678 224 M651 277 L622 237" stroke="#A68B6E" strokeWidth="7" strokeLinecap="round" fill="none" />
        <circle cx="685" cy="215" r="35" fill="#C4D6C0" /><circle cx="649" cy="198" r="42" fill="#D2E0CD" /><circle cx="621" cy="225" r="30" fill="#B9CEB5" />
        {/* 오른쪽 나무 열매 */}
        <g stroke="#8C6239" strokeWidth="1.4">
          <circle cx="624" cy="218" r="5" fill="#FDE68A" />
          <circle cx="642" cy="189" r="5.5" fill="#F9B8CE" />
          <circle cx="668" cy="196" r="5" fill="#FDE68A" />
          <circle cx="658" cy="220" r="5" fill="#F9B8CE" />
          <circle cx="690" cy="212" r="5" fill="#FDE68A" />
        </g>
      </g>

      {/* 교문 안쪽 동물 친구 1: 포근한 크림 고양이 */}
      <g transform="translate(332, 330)" stroke="#7D6B5D" strokeWidth="1.9">
        <ellipse cx="0" cy="27" rx="15" ry="3.5" fill="#8C857B" opacity="0.14" stroke="none" />
        <path d="M11 20 C24 18 25 7 17 6" fill="none" stroke="#F8D59E" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="0" cy="14" rx="11" ry="11" fill="#FFF4DC" />
        <polygon points="-9,4 -11,-5 -2,1" fill="#FFF4DC" strokeLinejoin="round" />
        <polygon points="9,4 11,-5 2,1" fill="#FFF4DC" strokeLinejoin="round" />
        <circle cx="0" cy="3" r="11" fill="#FFF4DC" />
        <circle cx="-3.8" cy="2.5" r="1.4" fill="#6E5849" stroke="none" />
        <circle cx="3.8" cy="2.5" r="1.4" fill="#6E5849" stroke="none" />
        <ellipse cx="-6.8" cy="5.5" rx="2.3" ry="1.3" fill="#F9B8CE" opacity="0.75" stroke="none" />
        <ellipse cx="6.8" cy="5.5" rx="2.3" ry="1.3" fill="#F9B8CE" opacity="0.75" stroke="none" />
        <path d="M-2.5 5.5 Q0 7.8 2.5 5.5" fill="none" strokeLinecap="round" strokeWidth="1.5" />
      </g>

      {/* 교문 안쪽 동물 친구 2: 복슬복슬 하얀 강아지 */}
      <g transform="translate(376, 332)" stroke="#7D6B5D" strokeWidth="1.9">
        <ellipse cx="0" cy="26" rx="15" ry="3.5" fill="#8C857B" opacity="0.14" stroke="none" />
        <ellipse cx="-10" cy="4" rx="4.5" ry="7.5" transform="rotate(18 -10 4)" fill="#FFFFFF" />
        <ellipse cx="10" cy="4" rx="4.5" ry="7.5" transform="rotate(-18 10 4)" fill="#FFFFFF" />
        <ellipse cx="0" cy="14" rx="11.5" ry="11" fill="#FFFFFF" />
        <circle cx="0" cy="3" r="11" fill="#FFFFFF" />
        <circle cx="-3.6" cy="2" r="1.4" fill="#6E5849" stroke="none" />
        <circle cx="3.6" cy="2" r="1.4" fill="#6E5849" stroke="none" />
        <circle cx="0" cy="4.5" r="1.5" fill="#6E5849" stroke="none" />
        <ellipse cx="-6.8" cy="5.5" rx="2.3" ry="1.3" fill="#F9B8CE" opacity="0.75" stroke="none" />
        <ellipse cx="6.8" cy="5.5" rx="2.3" ry="1.3" fill="#F9B8CE" opacity="0.75" stroke="none" />
        <path d="M-2.5 6.8 Q0 9 2.5 6.8" fill="none" strokeLinecap="round" strokeWidth="1.4" />
      </g>

      {/* 교문 안쪽 동물 친구 3: 귀 쫑긋 파스텔 토끼 */}
      <g transform="translate(422, 330)" stroke="#7D6B5D" strokeWidth="1.9">
        <ellipse cx="0" cy="27" rx="15" ry="3.5" fill="#8C857B" opacity="0.14" stroke="none" />
        <ellipse cx="-5" cy="-12" rx="3.8" ry="10" transform="rotate(-10 -5 -12)" fill="#FFE4EE" />
        <ellipse cx="5" cy="-12" rx="3.8" ry="10" transform="rotate(10 5 -12)" fill="#FFE4EE" />
        <ellipse cx="0" cy="14" rx="11" ry="11" fill="#FFE4EE" />
        <circle cx="0" cy="3" r="10.5" fill="#FFE4EE" />
        <circle cx="-3.6" cy="2.5" r="1.4" fill="#6E5849" stroke="none" />
        <circle cx="3.6" cy="2.5" r="1.4" fill="#6E5849" stroke="none" />
        <ellipse cx="-6.5" cy="5.5" rx="2.3" ry="1.3" fill="#F9A8D4" opacity="0.7" stroke="none" />
        <ellipse cx="6.5" cy="5.5" rx="2.3" ry="1.3" fill="#F9A8D4" opacity="0.7" stroke="none" />
        <path d="M-2.2 5.5 Q0 7.6 2.2 5.5" fill="none" strokeLinecap="round" strokeWidth="1.5" />
      </g>

      {/* 교문 기둥 */}
      <g stroke="#B7C0B5" strokeWidth="2.8">
        <rect x="166" y="176" width="82" height="190" rx="15" fill="url(#yg-stone)" />
        <rect x="512" y="176" width="82" height="190" rx="15" fill="url(#yg-stone)" />
        <rect x="153" y="166" width="108" height="24" rx="9" fill="#FFFDF9" />
        <rect x="499" y="166" width="108" height="24" rx="9" fill="#FFFDF9" />
      </g>
      <g fill="#DFE5DC">
        <rect x="181" y="210" width="52" height="5" rx="2.5" />
        <rect x="527" y="210" width="52" height="5" rx="2.5" />
      </g>

      {/* 둥근 아치 */}
      <path d="M205 181 C235 89 525 89 555 181" fill="none" stroke="#859B8A" strokeWidth="25" strokeLinecap="round" />
      <path d="M216 177 C249 111 511 111 544 177" fill="none" stroke="#C2D0C1" strokeWidth="7" strokeLinecap="round" />
      <path d="M208 184 H552" stroke="#859B8A" strokeWidth="13" strokeLinecap="round" />

      {/* 학교 이름 현판 */}
      <rect x="250" y="142" width="260" height="61" rx="15" fill="url(#yg-sign)" stroke="#B4C0B2" strokeWidth="2.8" />
      <rect x="259" y="151" width="242" height="43" rx="10" fill="#FFFFFF" stroke="#E9EDE5" strokeWidth="1.5" />
      <text x="380" y="179" textAnchor="middle" fontSize={fontSize} fontWeight="800" fill="#5A705F" letterSpacing="-.5" textLength="220" lengthAdjust="spacingAndGlyphs">{displayName}</text>
      <circle cx="380" cy="123" r="12" fill="#ECC378" stroke="#FFFFFF" strokeWidth="3" />
      <path d="M374 123 L379 128 L387 118" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

      {/* 왼쪽 마스코트: DC 후드티 입은 파스텔 곰돌이 */}
      <g transform="translate(154, 336)" stroke="#7D6B5D" strokeWidth="2">
        <ellipse cx="0" cy="36" rx="23" ry="4.5" fill="#8C857B" opacity="0.14" stroke="none" />
        <path d="M-16 8 C-21 12 -22 28 -18 34 H18 C22 28 21 12 16 8 Z" fill="#B8D8F8" strokeLinejoin="round" />
        <text x="0" y="25" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#FFFFFF" stroke="none" fontFamily="sans-serif">DC</text>
        <ellipse cx="22" cy="7" rx="5" ry="8.5" transform="rotate(-35 22 7)" fill="#FFF1E2" />
        <ellipse cx="-20" cy="15" rx="5" ry="8" transform="rotate(20 -20 15)" fill="#FFF1E2" />
        <circle cx="-13" cy="-16" r="6.5" fill="#FFF1E2" />
        <circle cx="13" cy="-16" r="6.5" fill="#FFF1E2" />
        <circle cx="0" cy="-5" r="17.5" fill="#FFF1E2" />
        <circle cx="-6" cy="-6" r="2" fill="#6E5849" stroke="none" />
        <circle cx="6" cy="-6" r="2" fill="#6E5849" stroke="none" />
        <ellipse cx="-10.5" cy="-1" rx="3.8" ry="2.2" fill="#F9B8CE" opacity="0.75" stroke="none" />
        <ellipse cx="10.5" cy="-1" rx="3.8" ry="2.2" fill="#F9B8CE" opacity="0.75" stroke="none" />
        <path d="M-4 0 Q0 3.8 4 0" fill="none" strokeLinecap="round" strokeWidth="1.9" />
      </g>

      {/* 오른쪽 마스코트 1: DC 별을 품에 든 파스텔 다람쥐 */}
      <g transform="translate(592, 336)" stroke="#7D6B5D" strokeWidth="2">
        <ellipse cx="0" cy="36" rx="22" ry="4.5" fill="#8C857B" opacity="0.14" stroke="none" />
        <path d="M13 24 C34 22 38 -6 22 -12 C13 -15 10 -2 15 6" fill="#E6B88A" strokeLinecap="round" />
        <path d="M-14 8 C-18 14 -18 28 -14 34 H14 C18 28 18 14 14 8 Z" fill="#E6B88A" strokeLinejoin="round" />
        <ellipse cx="-9.5" cy="-17" rx="4.2" ry="7" transform="rotate(-15 -9.5 -17)" fill="#D8A473" />
        <ellipse cx="9.5" cy="-17" rx="4.2" ry="7" transform="rotate(15 9.5 -17)" fill="#D8A473" />
        <circle cx="0" cy="-5" r="16" fill="#E6B88A" />
        <circle cx="-5.5" cy="-6" r="1.9" fill="#6E5849" stroke="none" />
        <circle cx="5.5" cy="-6" r="1.9" fill="#6E5849" stroke="none" />
        <ellipse cx="-10" cy="-1" rx="3.5" ry="2" fill="#F9B8CE" opacity="0.75" stroke="none" />
        <ellipse cx="10" cy="-1" rx="3.5" ry="2" fill="#F9B8CE" opacity="0.75" stroke="none" />
        <path d="M-3.8 0 Q0 3.5 3.8 0" fill="none" strokeLinecap="round" strokeWidth="1.8" />
        <polygon
          points="0,9 3.8,16.5 12,17.7 6,23.5 7.5,31.8 0,27.8 -7.5,31.8 -6,23.5 -12,17.7 -3.8,16.5"
          fill="#FEF08A"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <text x="0" y="23.5" textAnchor="middle" fontSize="7" fontWeight="900" fill="#8C6239" stroke="none" fontFamily="sans-serif">DC</text>
      </g>

      {/* 오른쪽 마스코트 2: DC 스카프 단 느긋한 카피바라 */}
      <g transform="translate(642, 342)" stroke="#7D6B5D" strokeWidth="2">
        <ellipse cx="0" cy="30" rx="24" ry="4.5" fill="#8C857B" opacity="0.14" stroke="none" />
        <ellipse cx="2" cy="16" rx="20" ry="13" fill="#DFC09C" />
        <rect x="-15" y="-6" width="26" height="17" rx="8" fill="#DFC09C" />
        <ellipse cx="-14" cy="-9" rx="3.5" ry="2.5" fill="#CFA97E" />
        <ellipse cx="2" cy="-9" rx="3.5" ry="2.5" fill="#CFA97E" />
        <circle cx="-8" cy="-1" r="1.7" fill="#6E5849" stroke="none" />
        <ellipse cx="-14" cy="2.5" rx="3.2" ry="1.8" fill="#F9B8CE" opacity="0.7" stroke="none" />
        <line x1="-14" y1="26" x2="-14" y2="30" strokeLinecap="round" strokeWidth="2.4" />
        <line x1="12" y1="26" x2="12" y2="30" strokeLinecap="round" strokeWidth="2.4" />
        <path d="M-12 7 Q0 12 10 7 L12 13 Q0 17 -12 13 Z" fill="#BCEAD5" />
        <text x="-1" y="13.5" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#4F6654" stroke="none" fontFamily="sans-serif">DC</text>
      </g>

      {/* 기둥 하단 작은 장식 */}
      <g fill="#ECEFE7" stroke="#B7C0B5" strokeWidth="2">
        <rect x="157" y="357" width="100" height="18" rx="8" />
        <rect x="503" y="357" width="100" height="18" rx="8" />
      </g>

      {/* 화단과 작은 꽃 */}
      <g>
        <path d="M96 375 Q123 343 156 375Z" fill="#C2D5BC" />
        <path d="M604 375 Q637 343 666 375Z" fill="#C2D5BC" />
        <g fill="#F6D1C7"><circle cx="116" cy="354" r="6"/><circle cx="136" cy="365" r="5"/><circle cx="625" cy="364" r="6"/><circle cx="646" cy="353" r="5"/></g>
        <g fill="#ECC378"><circle cx="116" cy="354" r="2"/><circle cx="136" cy="365" r="2"/><circle cx="625" cy="364" r="2"/><circle cx="646" cy="353" r="2"/></g>
      </g>
    </svg>
  );
}

export default function YeotGame({ universityName = '', onBack }) {
  const [gameData, setGameData] = useState(readSavedGame);
  const [selectedCandy, setSelectedCandy] = useState('yeot');
  const [activeThrow, setActiveThrow] = useState(null);
  const [burstSpot, setBurstSpot] = useState(null);
  const [message, setMessage] = useState('합격 기운을 담아 던져보자!');

  const schoolName = String(universityName || '').trim();
  const displaySchool = schoolName || '나의 목표 대학';

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(gameData));
    } catch (error) {
      console.warn('합격 기원 기록을 저장하지 못했어요.', error);
    }
  }, [gameData]);

  useEffect(() => {
    if (!burstSpot) return undefined;
    const timer = window.setTimeout(() => setBurstSpot(null), 550);
    return () => window.clearTimeout(timer);
  }, [burstSpot]);

  const throwCandy = () => {
    if (activeThrow) return;

    const today = getTodayKey();
    const nextSpotIndex = Math.floor(Math.random() * LANDING_SPOTS.length);
    const spot = LANDING_SPOTS[nextSpotIndex];
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    setGameData((previous) => ({
      ...previous,
      total: previous.total + 1,
      today: previous.date === today ? previous.today + 1 : 1,
      date: today,
    }));
    setActiveThrow({ id, ...spot, type: selectedCandy, startedAt: Date.now() });
    setMessage(selectedCandy === 'yeot' ? '휘리릭— 합격엿이 날아간다!' : '통통통— 찹쌀떡이 날아간다!');
  };

  const finishThrow = () => {
    if (!activeThrow) return;
    const landedSpot = { x: activeThrow.x, y: activeThrow.y, type: activeThrow.type };
    setGameData((previous) => ({
      ...previous,
      attached: [
        ...previous.attached,
        {
          id: activeThrow.id,
          x: activeThrow.x,
          y: activeThrow.y,
          rotate: activeThrow.rotate,
          type: activeThrow.type,
        },
      ].slice(-18),
    }));
    setBurstSpot(landedSpot);
    setActiveThrow(null);
    setMessage(
      landedSpot.type === 'yeot'
        ? '찰싹! 합격엿이 교문에 딱 붙었어!'
        : '통통 찰싹! 찹쌀떡 합격 기운 도착!'
    );
  };

  return (
    <main className="yg-page">
      <style>{`
        @keyframes dcYeotFlySmooth {
          0% {
            left: 14%;
            top: 86%;
            transform: translate(-50%, -50%) scale(0.75) rotate(-32deg);
            opacity: 0.95;
          }
          50% {
            left: var(--yg-mid-left, 45%);
            top: 22%;
            transform: translate(-50%, -50%) scale(1.18) rotate(14deg);
            opacity: 1;
          }
          100% {
            left: var(--yg-end-left, 50%);
            top: var(--yg-end-top, 48%);
            transform: translate(-50%, -50%) scale(1) rotate(0deg);
            opacity: 1;
          }
        }
        @keyframes dcRicecakeBounceFly {
          0% {
            left: 14%;
            top: 86%;
            transform: translate(-50%, -50%) scale(0.72) rotate(-15deg);
            opacity: 0.95;
          }
          35% {
            left: 34%;
            top: 32%;
            transform: translate(-50%, -50%) scale(1.15) rotate(18deg);
          }
          68% {
            left: 56%;
            top: 24%;
            transform: translate(-50%, -50%) scale(1.22) rotate(-14deg);
          }
          100% {
            left: var(--yg-end-left, 50%);
            top: var(--yg-end-top, 48%);
            transform: translate(-50%, -50%) scale(1) rotate(0deg);
            opacity: 1;
          }
        }
        @keyframes dcStickPop {
          0% {
            transform: translate(-50%, -50%) scale(0.4);
            opacity: 0.95;
          }
          100% {
            transform: translate(-50%, -50%) scale(1.85);
            opacity: 0;
          }
        }
        .dc-flying-yeot-boost {
          animation: dcYeotFlySmooth 0.52s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
        }
        .dc-flying-rice-boost {
          animation: dcRicecakeBounceFly 0.56s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
        }
      `}</style>

      <div className="yg-header-row">
        <div>
          <div className="yg-eyebrow">DREAM CAMPUS · PASS YOUR DREAM</div>
          <h1>합격 기원 던지기 <span aria-hidden="true">🍬</span></h1>
          <p>길쭉한 엿이나 찹쌀떡을 골라 목표 대학 교문에 붙여보자!</p>
        </div>
        {onBack && (
          <button type="button" className="yg-back-button" onClick={onBack}>
            ← 오락실 목록
          </button>
        )}
      </div>

      <section className="yg-game-card" aria-label="합격 기원 던지기 게임">
        <div className="yg-stats-row">
          <div className="yg-school-label">
            <span className="yg-label-caption">MY DREAM CAMPUS</span>
            <strong>{displaySchool}</strong>
            {!schoolName && <span className="yg-school-hint">마이페이지에서 목표 대학을 설정하면 교문 현판에 표시돼.</span>}
          </div>
          <div className="yg-counter-group">
            <div className="yg-counter"><span>전체 던지기</span><strong>{gameData.total.toLocaleString('ko-KR')}<small>회</small></strong></div>
            <div className="yg-counter"><span>오늘 던지기</span><strong>{gameData.today.toLocaleString('ko-KR')}<small>회</small></strong></div>
          </div>
        </div>

        <div className="yg-scene" aria-label={`${displaySchool} 교문 일러스트`}>
          <UniversityGate universityName={displaySchool} />

          {gameData.attached.map((item) => (
            <span
              className="yg-stuck-candy"
              key={item.id}
              style={{ left: `${item.x}%`, top: `${item.y}%`, transform: `translate(-50%, -50%) rotate(${item.rotate}deg)` }}
            >
              <CandyGraphic type={item.type} small />
            </span>
          ))}

          {burstSpot && (
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: `${burstSpot.x}%`,
                top: `${burstSpot.y}%`,
                width: '44px',
                height: '44px',
                borderRadius: '999px',
                border: burstSpot.type === 'yeot' ? '3px solid #FDE047' : '3px solid #F9A8D4',
                background: burstSpot.type === 'yeot' ? 'rgba(254, 240, 138, 0.35)' : 'rgba(249, 168, 212, 0.35)',
                pointerEvents: 'none',
                zIndex: 6,
                animation: 'dcStickPop 0.52s ease-out forwards',
              }}
            />
          )}

          {activeThrow && (
            <span
              key={activeThrow.id}
              className={`yg-flying-candy ${activeThrow.type === 'ricecake' ? 'dc-flying-rice-boost' : 'dc-flying-yeot-boost'}`}
              style={{
                '--yg-end-left': `${activeThrow.x}%`,
                '--yg-mid-left': `${(18 + activeThrow.x) / 2}%`,
                '--yg-end-top': `${activeThrow.y}%`,
                filter: 'drop-shadow(0 8px 14px rgba(125, 107, 93, 0.22))',
              }}
              onAnimationEnd={finishThrow}
            >
              <CandyGraphic type={activeThrow.type} />
            </span>
          )}

          <span className="yg-scene-caption">DREAM CAMPUS의 합격 기원 교문</span>
        </div>

        <div className="yg-action-area">
          <div className="yg-message" aria-live="polite">{message}</div>
          <div className="yg-candy-picker" role="group" aria-label="던질 간식 선택">
            <button type="button" className={`yg-candy-choice ${selectedCandy === 'yeot' ? 'selected' : ''}`} onClick={() => setSelectedCandy('yeot')} disabled={Boolean(activeThrow)} aria-pressed={selectedCandy === 'yeot'}>
              <CandyGraphic type="yeot" small />
              <span><strong>길쭉한 엿</strong><small>딱 붙어라!</small></span>
            </button>
            <button type="button" className={`yg-candy-choice ${selectedCandy === 'ricecake' ? 'selected' : ''}`} onClick={() => setSelectedCandy('ricecake')} disabled={Boolean(activeThrow)} aria-pressed={selectedCandy === 'ricecake'}>
              <CandyGraphic type="ricecake" small />
              <span><strong>찹쌀떡</strong><small>찰싹 붙어라!</small></span>
            </button>
          </div>
          <button type="button" className="yg-throw-button" onClick={throwCandy} disabled={Boolean(activeThrow)}>
            {activeThrow ? '날아가는 중...' : selectedCandy === 'yeot' ? '🍬 엿 던지기!' : '🍡 찹쌀떡 던지기!'}
          </button>
          <p className="yg-howto">간식을 선택하고 버튼을 눌러봐. 교문에 붙으면 횟수가 기록돼!</p>
        </div>
      </section>

      <div className="yg-footnote">
        <span aria-hidden="true">♡</span>
        합격을 기원하는 재미용 콘텐츠야. 실제 합격 여부나 가능성을 예측하지 않아.
      </div>
    </main>
  );
}