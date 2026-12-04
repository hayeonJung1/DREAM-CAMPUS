import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight, Camera, CheckCircle2, ChevronLeft, ChevronRight, FileText, Gamepad2,
  Lock, MailOpen, RefreshCw, Send, Sparkles, Trash2, X,
} from 'lucide-react';
import YeotGame from '../../components/arcade/YeotGame.jsx';
import StudentIdCard from '../../components/common/StudentIdCard.jsx';
import { resizeImageFile } from '../../utils/appUtils.js';
import './ArcadePage.css';

const LETTERS_STORAGE_KEY = 'dream_campus_future_letters';
const STAMPS_STORAGE_KEY = 'dream_campus_arcade_stamps';
const ACCOUNT_OVERRIDE_KEY = 'dream_campus_account_override';

const universityOptions = [
  '서울대학교', '연세대학교', '고려대학교', '성균관대학교', '한양대학교',
  '서강대학교', '중앙대학교', '경희대학교', '한국외국어대학교', '서울시립대학교',
  '건국대학교', '동국대학교', '홍익대학교', '국민대학교', '숭실대학교',
  '세종대학교', '단국대학교', '인하대학교', '아주대학교', '가천대학교',
  '경기대학교', '동양미래대학교',
];

function readStoredProfile() {
  try {
    const candidateKeys = [
      'dream_campus_profile',
      'dreamCampusProfile',
      'studentProfile',
      'profile',
    ];
    for (const key of candidateKeys) {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    }
  } catch {}
  return {};
}

function buildSafeProfile(rawProfile = {}, fallbackUniversity = '고려대학교') {
  return {
    name: typeof rawProfile.name === 'string' ? rawProfile.name : '',
    university: typeof rawProfile.university === 'string' && rawProfile.university.trim()
      ? rawProfile.university
      : fallbackUniversity,
    major: typeof rawProfile.major === 'string' ? rawProfile.major : '',
    admissionYear: rawProfile.admissionYear ? String(rawProfile.admissionYear) : '2027',
    photo: typeof rawProfile.photo === 'string' ? rawProfile.photo : '',
  };
}

const ARCADE_MENU_ITEMS = [
  {
    id: 'yeot',
    emoji: '🍬',
    title: '합격엿 붙이기',
    description: '길쭉한 엿이나 찹쌀떡을 목표 대학 교문에 던져봐!',
    status: '이용 가능',
    available: true,
    tone: 'peach',
    actionText: '게임 시작하기',
  },
  {
    id: 'student-card',
    emoji: '🎓',
    title: '미래 대학생 학생증',
    description: '나의 목표 대학 입학 예정 학생증 설정 및 확인하기',
    status: '바로 보기',
    available: true,
    tone: 'student',
    actionText: '학생증 확인하기',
  },
  {
    id: 'charm',
    emoji: '🧧',
    title: '나만의 합격 부적',
    description: '7종 귀여운 캐릭터를 골라 나만의 합격 부적 만들기',
    status: '이용 가능',
    available: true,
    tone: 'pink',
    actionText: '부적 만들기',
  },
  {
    id: 'fortune',
    emoji: '🔮',
    title: '오늘의 운세',
    description: '오늘의 공부운과 행운의 메시지 확인하기',
    status: '이용 가능',
    available: true,
    tone: 'lavender',
    actionText: '운세 뽑기',
  },
  {
    id: 'roulette',
    emoji: '🎯',
    title: '찍기 신 돌림판',
    description: '선택지를 돌려 오늘의 행운 번호 뽑기',
    status: '이용 가능',
    available: true,
    tone: 'blue',
    actionText: '돌림판 돌리기',
  },
  {
    id: 'letter',
    emoji: '💌',
    title: '미래의 나에게 편지',
    description: '지금의 마음을 비밀 봉투에 담아 미래의 나에게 남기기',
    status: '이용 가능',
    available: true,
    tone: 'mint',
    actionText: '편지 쓰기',
  },
  {
    id: 'break',
    emoji: '☁️',
    title: '5분 휴식 뽑기',
    description: '잠깐 쉬어갈 수 있는 작은 미션 뽑기',
    status: '이용 가능',
    available: true,
    tone: 'cream',
    actionText: '미션 뽑기',
  },
  {
    id: 'ox-quiz',
    emoji: '🧠',
    title: '수능 마인드 OX 퀴즈',
    description: '시험장 실전 꿀팁과 멘탈 관리 상식 OX로 점검하기',
    status: '이용 가능',
    available: true,
    tone: 'lavender',
    actionText: '퀴즈 풀기',
  },
  {
    id: 'stamps',
    emoji: '🏅',
    title: '합격 기운 스탬프 판',
    description: '오락실 콘텐츠를 즐기고 합격 도장 8개 모으기',
    status: '이용 가능',
    available: true,
    tone: 'peach',
    actionText: '도장판 보기',
  },
];

const STAMP_TARGETS = ARCADE_MENU_ITEMS.filter((item) => item.id !== 'stamps');

const CHARM_CHARACTERS = [
  { id: 'puppy', label: '구름 강아지', emoji: '🐶' },
  { id: 'hamster', label: '별 햄스터', emoji: '🐹' },
  { id: 'squirrel', label: '도토리 다람쥐', emoji: '🐿️' },
  { id: 'chick', label: '학사모 병아리', emoji: '🐣' },
  { id: 'mochi', label: '새싹 모찌', emoji: '🌱' },
  { id: 'star', label: '별 요정', emoji: '⭐' },
  { id: 'bear', label: '클로버 곰돌이', emoji: '🐻' },
];

const CHARM_PRESETS = [
  { id: 'possible', top: '무조건', bottom: '가능한!', slogan: '실수 없이 실력 발휘 · 최초합 기원' },
  { id: 'lucky', top: '행운', bottom: '부적', slogan: '찍는 족족 정답 · 행운 기운 가득' },
  { id: 'pass', top: '최초합', bottom: '확정!', slogan: '목표 대학 정문 당당히 돌파' },
  { id: 'ace', top: '수능', bottom: '대박!', slogan: '시험장 긴장 제로 · 평소 실력 200%' },
];

const OX_QUIZ_LIST = [
  {
    question: '모르는 문제가 나왔을 때 3분 이상 붙잡고 있는 것보다, 별표 치고 넘어간 뒤 나중에 다시 보는 것이 유리하다.',
    answer: 'O',
    explanation: '한 문제에 오래 매달리면 뒤쪽 쉬운 문제를 풀 시간이 부족해져요. 과감히 넘어가고 남은 시간에 돌아오는 전략이 핵심입니다!',
  },
  {
    question: '시험 당일 점심시간에는 에너지를 많이 써야 하므로 평소보다 기름지고 매운 음식을 든든하게 먹는 것이 좋다.',
    answer: 'X',
    explanation: '기름지거나 자극적인 음식은 오후 영어·탐구 영역 시간에 졸음이나 소화 불량을 유발할 수 있어요. 평소 먹던 가볍고 따뜻한 도시락이 최고!',
  },
  {
    question: '오답노트를 만들 때는 문제 전체를 예쁘게 베껴 적는 것보다, 내가 왜 틀렸는지(개념 부족/실수/선지 함정)를 적는 것이 중요하다.',
    answer: 'O',
    explanation: '문제 베끼기에 시간을 쓰기보다 틀린 이유와 다음에 같은 실수를 안 할 한 줄 행동 원칙을 적는 것이 훨씬 효과적이에요.',
  },
  {
    question: '시험 전날 밤에는 잠을 3시간만 자고 전 과목 요약집을 밤새 훑어보는 것이 기억에 더 잘 남는다.',
    answer: 'X',
    explanation: '수면이 부족하면 독해 속도와 집중력이 급격히 떨어져요. 최소 6~7시간 숙면해야 시험장에서 제 실력이 나옵니다.',
  },
  {
    question: 'OMR 카드 마킹은 종료 5분 전에 한꺼번에 몰아서 하는 것보다, 페이지 단위나 종료 10분 전 여유 있게 옮겨 적는 것이 안전하다.',
    answer: 'O',
    explanation: '종료 직전에 급하게 마킹하면 밀려 쓰기 실수가 나기 쉬워요. 여유 시간을 확보해 마킹 후 수험번호와 답안을 한 번 더 확인하세요!',
  },
];

const FORTUNE_LIST = [
  {
    grade: '대길 · 집중력 폭발',
    keyword: '차분한 몰입',
    message: '어제 헷갈렸던 개념이 오늘 문제 속에서 반갑게 보일 거예요. 오답노트를 한 번만 가볍게 훑어보세요!',
    luckyItem: '파스텔 형광펜 & 따뜻한 물 한 잔',
  },
  {
    grade: '길 · 실전 감각 상승',
    keyword: '정확한 풀이',
    message: '시간 배분이 평소보다 매끄럽게 흘러가는 날입니다. 첫 느낌을 믿고 선지를 끝까지 차분히 읽어보세요.',
    luckyItem: '초콜릿 한 조각',
  },
  {
    grade: '대길 · 행운의 기운',
    keyword: '꾸준함의 힘',
    message: '지금까지 쌓아온 공부 시간이 든든한 방패가 되어줍니다. 조급해하지 말고 오늘 계획의 80%만 채워도 대성공!',
    luckyItem: '좋아하는 플레이리스트 1곡',
  },
  {
    grade: '길 · 반전의 기회',
    keyword: '약점 보완',
    message: '틀렸던 문제를 다시 풀어보면 의외로 술술 풀리는 날이에요. 작은 성취감을 꼭 칭찬해 주세요.',
    luckyItem: '포스트잇 메모',
  },
  {
    grade: '대길 · 합격 기운 가득',
    keyword: '자신감',
    message: '목표 대학 캠퍼스를 걷는 상상을 잠깐 해보세요. 오늘의 한 페이지가 그날과 가장 가깝게 이어져 있습니다.',
    luckyItem: '손목 스트레칭 30초',
  },
  {
    grade: '대길 · 직관력 최고조',
    keyword: '선명한 사고',
    message: '복잡해 보이던 지문도 핵심 문장이 한눈에 들어오는 날! 조건에 밑줄만 잘 그어도 정답률이 쑥 올라갑니다.',
    luckyItem: '샤프심 새 걸로 갈아끼우기',
  },
  {
    grade: '길 · 평온한 멘탈',
    keyword: '흔들림 없음',
    message: '주변 속도에 휩쓸리지 않고 나만의 페이스를 지킬 수 있어요. 쉬는 시간 5분 휴식이 큰 도움이 됩니다.',
    luckyItem: '달콤한 캔디 하나',
  },
  {
    grade: '대길 · 암기 운 상승',
    keyword: '기억력 반짝',
    message: '오늘 외운 영단어와 개념은 시험장에서도 선명하게 떠오를 거예요. 자기 전 10분 복습을 추천해요!',
    luckyItem: '파란색 볼펜',
  },
  {
    grade: '길 · 귀인의 도움',
    keyword: '좋은 힌트',
    message: '우연히 다시 본 문제집 한 페이지나 선생님의 한마디가 결정적인 힌트가 되어줄 날입니다.',
    luckyItem: '깨끗하게 정리한 책상',
  },
  {
    grade: '초대길 · 만점 기운',
    keyword: '완벽한 마무리',
    message: '실수할 뻔한 문제도 검산 과정에서 귀신같이 잡아내는 날! 마지막 종이 칠 때까지 집중력을 유지해 보세요.',
    luckyItem: '응원 스티커',
  },
];

const BREAK_MISSIONS = [
  {
    emoji: '🪟',
    title: '창문 열고 신선한 공기 5번 깊게 들이마시기',
    tip: '뇌에 산소가 공급되면 졸음이 싹 가시고 집중력이 다시 올라가요.',
  },
  {
    emoji: '🙆‍♀️',
    title: '기지개 쭉 펴고 목·어깨 10초씩 천천히 돌리기',
    tip: '오래 숙이고 있던 목과 승모근 긴장을 풀어주면 두통 예방에 좋아요.',
  },
  {
    emoji: '💧',
    title: '시원하거나 따뜻한 물 한 컵 천천히 마시기',
    tip: '수분 보충만으로도 피로감이 훨씬 줄어듭니다.',
  },
  {
    emoji: '👀',
    title: '책과 화면에서 눈을 떼고 20초 동안 먼 곳 바라보기',
    tip: '눈의 초점 근육을 쉬게 해주면 다음 교시 문제 읽는 속도가 빨라져요.',
  },
  {
    emoji: '🎧',
    title: '좋아하는 노래 딱 한 곡만 눈 감고 감상하기',
    tip: '5분 타이머를 맞춰두면 죄책감 없이 기분 전환을 할 수 있어요.',
  },
  {
    emoji: '✍️',
    title: '오늘 내가 잘한 일 한 가지만 메모장에 적기',
    tip: '완벽하지 않아도 오늘 책상 앞에 앉아 있는 것만으로 이미 대단해요.',
  },
];

const ROULETTE_COMMENTS = {
  1: '망설임 없이 첫 번째 선지가 정답으로 빛나는 날이에요!',
  2: '차분하게 비교했을 때 2번이 딱 정답으로 이어집니다!',
  3: '고민될 땐 중심을 잡아주는 3번이 든든한 행운 번호!',
  4: '끝까지 꼼꼼히 확인한 사람에게 찾아오는 역전의 4번!',
  5: '마지막 선지까지 놓치지 않는 집중력이 빛을 발하는 5번!',
};

function CharmCharacterIllustration({ characterId, strokeColor }) {
  switch (characterId) {
    case 'puppy':
      return (
        <g transform="translate(150, 198)">
          <path
            d="M -52 34 C -62 34 -68 24 -62 15 C -64 4 -52 -4 -41 2 C -34 -8 -16 -8 -9 2 C 0 -8 18 -8 25 2 C 36 -4 48 4 46 15 C 52 24 46 34 36 34 Z"
            fill="#ffffff"
            stroke={strokeColor}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ellipse cx="-24" cy="-12" rx="10" ry="14" fill="#ffffff" stroke={strokeColor} strokeWidth="3" />
          <ellipse cx="24" cy="-12" rx="10" ry="14" fill="#ffffff" stroke={strokeColor} strokeWidth="3" />
          <circle cx="0" cy="-14" r="24" fill="#ffffff" stroke={strokeColor} strokeWidth="3" />
          <polygon points="0,-52 -24,-41 0,-31 24,-41" fill="#334155" stroke={strokeColor} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="-12" y="-37" width="24" height="7" rx="3" fill="#475569" stroke={strokeColor} strokeWidth="2.2" />
          <line x1="20" y1="-40" x2="25" y2="-28" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="-8" cy="-15" r="2.8" fill={strokeColor} />
          <circle cx="8" cy="-15" r="2.8" fill={strokeColor} />
          <ellipse cx="-14" cy="-9" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.7" />
          <ellipse cx="14" cy="-9" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.7" />
          <ellipse cx="0" cy="-10" rx="3" ry="2.2" fill={strokeColor} />
          <path d="M -5 -6 Q 0 -1 5 -6" fill="none" stroke={strokeColor} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );

    case 'hamster':
      return (
        <g transform="translate(150, 196)">
          <circle cx="-24" cy="-32" r="9.5" fill="#fde68a" stroke={strokeColor} strokeWidth="3" />
          <circle cx="24" cy="-32" r="9.5" fill="#fde68a" stroke={strokeColor} strokeWidth="3" />
          <path
            d="M -34 26 C -42 6 -36 -26 0 -26 C 36 -26 42 6 34 26 C 26 36 -26 36 -34 26 Z"
            fill="#fef3c7"
            stroke={strokeColor}
            strokeWidth="3"
          />
          <ellipse cx="0" cy="8" rx="22" ry="20" fill="#ffffff" />
          <path d="M -16 -10 Q -11 -16 -6 -10" fill="none" stroke={strokeColor} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 6 -10 Q 11 -16 16 -10" fill="none" stroke={strokeColor} strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="-20" cy="-3" rx="5.5" ry="3.5" fill="#fda4af" opacity="0.75" />
          <ellipse cx="20" cy="-3" rx="5.5" ry="3.5" fill="#fda4af" opacity="0.75" />
          <circle cx="0" cy="-5" r="2.4" fill={strokeColor} />
          <polygon
            points="0,-2 6,10 19,12 9,20 12,33 0,26 -12,33 -9,20 -19,12 -6,10"
            fill="#fde047"
            stroke={strokeColor}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        </g>
      );

    case 'squirrel':
      return (
        <g transform="translate(145, 196)">
          <path
            d="M 22 24 C 54 24 62 -16 38 -26 C 24 -32 16 -14 24 -2"
            fill="#d99b66"
            stroke={strokeColor}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <ellipse cx="-16" cy="-32" rx="7" ry="11" fill="#c68652" stroke={strokeColor} strokeWidth="3" />
          <ellipse cx="14" cy="-32" rx="7" ry="11" fill="#c68652" stroke={strokeColor} strokeWidth="3" />
          <ellipse cx="-2" cy="4" rx="28" ry="30" fill="#d99b66" stroke={strokeColor} strokeWidth="3" />
          <ellipse cx="-4" cy="10" rx="17" ry="18" fill="#fef3c7" />
          <circle cx="-12" cy="-10" r="2.8" fill={strokeColor} />
          <circle cx="6" cy="-10" r="2.8" fill={strokeColor} />
          <ellipse cx="-18" cy="-4" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.75" />
          <ellipse cx="12" cy="-4" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.75" />
          <path d="M -6 -4 Q -3 1 0 -4" fill="none" stroke={strokeColor} strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="-4" cy="14" rx="11" ry="12" fill="#92400e" stroke={strokeColor} strokeWidth="2.6" />
          <path d="M -16 9 Q -4 1 8 9 Z" fill="#78350f" stroke={strokeColor} strokeWidth="2.5" />
        </g>
      );

    case 'chick':
      return (
        <g transform="translate(150, 198)">
          <ellipse cx="0" cy="4" rx="28" ry="29" fill="#fde047" stroke={strokeColor} strokeWidth="3" />
          <polygon points="0,-42 -24,-31 0,-21 24,-31" fill="#334155" stroke={strokeColor} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="-12" y="-27" width="24" height="7" rx="3" fill="#475569" stroke={strokeColor} strokeWidth="2.2" />
          <line x1="20" y1="-30" x2="25" y2="-18" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M -27 2 C -38 -4 -38 14 -26 15" fill="#facc15" stroke={strokeColor} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 27 2 C 38 -4 38 14 26 15" fill="#facc15" stroke={strokeColor} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="-10" y1="32" x2="-10" y2="39" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
          <line x1="10" y1="32" x2="10" y2="39" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
          <circle cx="-10" cy="-6" r="2.8" fill={strokeColor} />
          <circle cx="10" cy="-6" r="2.8" fill={strokeColor} />
          <ellipse cx="-16" cy="0" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.7" />
          <ellipse cx="16" cy="0" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.7" />
          <polygon points="-5,-1 5,-1 0,6" fill="#fb923c" stroke={strokeColor} strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      );

    case 'mochi':
      return (
        <g transform="translate(150, 202)">
          <line x1="0" y1="-26" x2="0" y2="-39" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="-11" cy="-41" rx="10" ry="5.5" transform="rotate(-22 -11 -41)" fill="#4ade80" stroke={strokeColor} strokeWidth="2.5" />
          <ellipse cx="11" cy="-41" rx="10" ry="5.5" transform="rotate(22 11 -41)" fill="#4ade80" stroke={strokeColor} strokeWidth="2.5" />
          <path
            d="M -38 14 C -40 -12 -22 -26 0 -26 C 22 -26 40 -12 38 14 C 36 28 20 32 0 32 C -20 32 -36 28 -38 14 Z"
            fill="#ffffff"
            stroke={strokeColor}
            strokeWidth="3.2"
          />
          <circle cx="-13" cy="2" r="3" fill={strokeColor} />
          <circle cx="13" cy="2" r="3" fill={strokeColor} />
          <ellipse cx="-21" cy="8" rx="5.5" ry="3.2" fill="#fda4af" opacity="0.75" />
          <ellipse cx="21" cy="8" rx="5.5" ry="3.2" fill="#fda4af" opacity="0.75" />
          <path d="M -6 6 Q -3 11 0 6 Q 3 11 6 6" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'star':
      return (
        <g transform="translate(150, 198)">
          <line x1="24" y1="16" x2="42" y2="-12" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
          <polygon
            points="44,-22 47,-15 54,-14 49,-9 50,-2 44,-6 38,-2 39,-9 34,-14 41,-15"
            fill="#fef08a"
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon
            points="0,-38 12,-14 38,-10 19,8 24,34 0,21 -24,34 -19,8 -38,-10 -12,-14"
            fill="#fde047"
            stroke={strokeColor}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="-9" cy="-2" r="2.8" fill={strokeColor} />
          <circle cx="9" cy="-2" r="2.8" fill={strokeColor} />
          <ellipse cx="-15" cy="4" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.75" />
          <ellipse cx="15" cy="4" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.75" />
          <path d="M -4 5 Q 0 10 4 5" fill="none" stroke={strokeColor} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );

    case 'bear':
    default:
      return (
        <g transform="translate(148, 196)">
          <path
            d="M -24 14 C -30 24 -28 36 -14 36 L 16 36 C 28 36 30 24 22 14 Z"
            fill="#bfdbfe"
            stroke={strokeColor}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="-8" cy="25" r="2" fill="#ffffff" />
          <circle cx="6" cy="27" r="2" fill="#ffffff" />
          <circle cx="-22" cy="-28" r="9.5" fill="#fde6c4" stroke={strokeColor} strokeWidth="3" />
          <circle cx="22" cy="-28" r="9.5" fill="#fde6c4" stroke={strokeColor} strokeWidth="3" />
          <path
            d="M -32 -8 C -36 -24 -20 -32 0 -32 C 20 -32 36 -24 32 -8 C 36 8 20 16 0 16 C -20 16 -36 8 -32 -8 Z"
            fill="#fde6c4"
            stroke={strokeColor}
            strokeWidth="3"
          />
          <line x1="-15" y1="-15" x2="-8" y2="-12" stroke={strokeColor} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="15" y1="-15" x2="8" y2="-12" stroke={strokeColor} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="-10" cy="-7" r="2.6" fill={strokeColor} />
          <circle cx="10" cy="-7" r="2.6" fill={strokeColor} />
          <ellipse cx="-19" cy="-1" rx="5.5" ry="3.5" fill="#fb7185" opacity="0.65" />
          <ellipse cx="19" cy="-1" rx="5.5" ry="3.5" fill="#fb7185" opacity="0.65" />
          <path d="M -5 0 Q -2.5 4 0 0 Q 2.5 4 5 0" fill="none" stroke={strokeColor} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="20" y1="22" x2="36" y2="2" stroke="#15803d" strokeWidth="2.8" strokeLinecap="round" />
          <g transform="translate(38, -2)" fill="#4ade80" stroke={strokeColor} strokeWidth="2.2">
            <circle cx="-5" cy="-5" r="5.5" />
            <circle cx="5" cy="-5" r="5.5" />
            <circle cx="-5" cy="5" r="5.5" />
            <circle cx="5" cy="5" r="5.5" />
          </g>
        </g>
      );
  }
}

const panelCardStyle = {
  background: '#ffffff',
  border: '1px solid #e6ebf2',
  borderRadius: '24px',
  padding: '28px',
  boxShadow: '0 10px 30px rgba(30, 41, 59, 0.05)',
};

const subHeaderBarStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  marginBottom: '18px',
  flexWrap: 'wrap',
};

const backBtnStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  padding: '10px 16px',
  borderRadius: '12px',
  border: '1px solid #dce3ec',
  background: '#ffffff',
  color: '#334155',
  fontWeight: 600,
  fontSize: '14px',
  cursor: 'pointer',
};

const primaryBtnStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  padding: '12px 22px',
  borderRadius: '14px',
  border: 'none',
  background: 'linear-gradient(135deg, #647aa3 0%, #7c93bd 100%)',
  color: '#ffffff',
  fontWeight: 700,
  fontSize: '14px',
  cursor: 'pointer',
  boxShadow: '0 6px 16px rgba(100, 122, 163, 0.25)',
};

const modalInputStyle = {
  width: '100%',
  padding: '11px 14px',
  borderRadius: '12px',
  border: '1px solid #d8e0ea',
  background: '#ffffff',
  fontSize: '14px',
  color: '#1e293b',
  boxSizing: 'border-box',
};

export default function ArcadePage({ universityName, profile, onProfileChange }) {
  const [selectedFeature, setSelectedFeature] = useState(() => {
    const state = window.history.state || {};
    const valid = ['yeot', 'charm', 'fortune', 'roulette', 'letter', 'break', 'ox-quiz', 'stamps'];
    return state.dreamCampusPage === 'arcade' && valid.includes(state.dreamCampusArcadeFeature)
      ? state.dreamCampusArcadeFeature
      : 'menu';
  });

  const hasUniversity = Boolean(String(universityName || '').trim());
  const defaultUniv = hasUniversity ? String(universityName).trim() : '고려대학교';

  // 학생증 · 목표 설정 모달 상태
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [draft, setDraft] = useState(() =>
    buildSafeProfile({ ...readStoredProfile(), ...(profile || {}) }, defaultUniv)
  );
  const [cardNotice, setCardNotice] = useState('');
  const [photoLoading, setPhotoLoading] = useState(false);

  // 스탬프 상태
  const [collectedStamps, setCollectedStamps] = useState(() => {
    try {
      const raw = localStorage.getItem(STAMPS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // 나만의 합격 부적 상태
  const [charmName, setCharmName] = useState('');
  const [charmUniv, setCharmUniv] = useState(defaultUniv);
  const [charmPresetId, setCharmPresetId] = useState(CHARM_PRESETS[0].id);
  const [charmCharacterId, setCharmCharacterId] = useState(CHARM_CHARACTERS[0].id);
  const [charmColor, setCharmColor] = useState('yellow');

  // 오늘의 운세 상태
  const [fortuneIndex, setFortuneIndex] = useState(0);
  const [fortuneRevealed, setFortuneRevealed] = useState(false);

  // 찍기 신 돌림판 상태
  const [pickedNumber, setPickedNumber] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [showRoulettePopup, setShowRoulettePopup] = useState(false);

  // 5분 휴식 뽑기 상태
  const [breakIndex, setBreakIndex] = useState(0);
  const [breakRevealed, setBreakRevealed] = useState(false);

  // 미래의 나에게 편지 상태
  const [letterTitle, setLetterTitle] = useState('');
  const [letterText, setLetterText] = useState('');
  const [openedLetter, setOpenedLetter] = useState(null);
  const [letters, setLetters] = useState(() => {
    try {
      const raw = localStorage.getItem(LETTERS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // 수능 마인드 OX 퀴즈 상태
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    if (hasUniversity) {
      setCharmUniv(String(universityName).trim());
    }
  }, [hasUniversity, universityName]);

  useEffect(() => {
    if (profile && typeof profile === 'object') {
      setDraft((prev) => buildSafeProfile({ ...prev, ...profile }, defaultUniv));
    }
  }, [profile, defaultUniv]);

  useEffect(() => {
    const handlePopState = (event) => {
      if (event.state?.dreamCampusPage === 'arcade') {
        setSelectedFeature(event.state.dreamCampusArcadeFeature || 'menu');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const recordStamp = (featureId) => {
    if (!STAMP_TARGETS.some((item) => item.id === featureId)) return;
    setCollectedStamps((prev) => {
      if (prev.includes(featureId)) return prev;
      const next = [...prev, featureId];
      try {
        localStorage.setItem(STAMPS_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const openStudentCardModal = () => {
    const stored = readStoredProfile();
    const base = { ...stored, ...(profile || {}) };
    setDraft(buildSafeProfile(base, defaultUniv));
    setCardNotice('');
    setIsCardModalOpen(true);
    recordStamp('student-card');
  };

  const updateDraft = (field, value) => {
    setDraft((previous) => ({ ...previous, [field]: value }));
  };

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setPhotoLoading(true);
    setCardNotice('사진을 처리하고 있어...');
    try {
      const photo = await resizeImageFile(file);
      updateDraft('photo', photo);
      setCardNotice('프로필 사진을 등록했어.');
    } catch (error) {
      setCardNotice(error.message || '사진을 등록하지 못했어. 다른 파일을 선택해 줘.');
    } finally {
      setPhotoLoading(false);
      event.target.value = '';
    }
  };

  const saveCardProfile = (event) => {
    event.preventDefault();
    const safeSaved = buildSafeProfile(draft, defaultUniv);
    onProfileChange?.(safeSaved);
    try {
      localStorage.setItem('dream_campus_profile', JSON.stringify(safeSaved));
      if (safeSaved.name?.trim()) {
        const rawOverride = localStorage.getItem(ACCOUNT_OVERRIDE_KEY);
        const prevOverride = rawOverride ? JSON.parse(rawOverride) : {};
        localStorage.setItem(
          ACCOUNT_OVERRIDE_KEY,
          JSON.stringify({ ...prevOverride, name: safeSaved.name.trim() })
        );
      }
    } catch {}
    setIsCardModalOpen(false);
  };

  const openFeature = (featureId) => {
    if (featureId === 'student-card') {
      openStudentCardModal();
      return;
    }

    recordStamp(featureId);
    window.history.pushState(
      {
        ...(window.history.state || {}),
        dreamCampusPage: 'arcade',
        dreamCampusArcadeFeature: featureId,
      },
      '',
      window.location.href
    );
    setSelectedFeature(featureId);
  };

  const returnToMenu = () => {
    if (window.history.state?.dreamCampusArcadeFeature) {
      window.history.back();
    } else {
      setSelectedFeature('menu');
    }
  };

  const drawFortune = () => {
    let next = Math.floor(Math.random() * FORTUNE_LIST.length);
    if (fortuneRevealed && FORTUNE_LIST.length > 1 && next === fortuneIndex) {
      next = (next + 1) % FORTUNE_LIST.length;
    }
    setFortuneIndex(next);
    setFortuneRevealed(true);
  };

  const drawBreakMission = () => {
    let next = Math.floor(Math.random() * BREAK_MISSIONS.length);
    if (breakRevealed && BREAK_MISSIONS.length > 1 && next === breakIndex) {
      next = (next + 1) % BREAK_MISSIONS.length;
    }
    setBreakIndex(next);
    setBreakRevealed(true);
  };

  const spinRoulette = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setShowRoulettePopup(false);
    let ticks = 0;
    const timer = window.setInterval(() => {
      ticks += 1;
      setPickedNumber((ticks % 5) + 1);
      if (ticks >= 14) {
        window.clearInterval(timer);
        const finalNum = Math.floor(Math.random() * 5) + 1;
        setPickedNumber(finalNum);
        setIsSpinning(false);
        setShowRoulettePopup(true);
      }
    }, 65);
  };

  const saveLetter = (event) => {
    event.preventDefault();
    const trimmed = letterText.trim();
    if (!trimmed) return;

    const nextLetters = [
      {
        id: Date.now(),
        title: letterTitle.trim() || `${defaultUniv} 합격한 미래의 나에게`,
        content: trimmed,
        targetUniv: defaultUniv,
        createdAt: new Date().toLocaleDateString('ko-KR', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
      },
      ...letters,
    ];
    setLetters(nextLetters);
    setLetterTitle('');
    setLetterText('');
    try {
      localStorage.setItem(LETTERS_STORAGE_KEY, JSON.stringify(nextLetters));
    } catch {}
  };

  const deleteLetter = (event, id) => {
    event.stopPropagation();
    const nextLetters = letters.filter((item) => item.id !== id);
    setLetters(nextLetters);
    if (openedLetter?.id === id) {
      setOpenedLetter(null);
    }
    try {
      localStorage.setItem(LETTERS_STORAGE_KEY, JSON.stringify(nextLetters));
    } catch {}
  };

  const handleOxSelect = (choice) => {
    if (selectedChoice !== null) return;
    setSelectedChoice(choice);
    if (choice === OX_QUIZ_LIST[quizIndex].answer) {
      setQuizScore((prev) => prev + 1);
    }
  };

  const handleNextOx = () => {
    if (quizIndex + 1 >= OX_QUIZ_LIST.length) {
      setQuizFinished(true);
    } else {
      setQuizIndex((prev) => prev + 1);
      setSelectedChoice(null);
    }
  };

  const resetOxQuiz = () => {
    setQuizIndex(0);
    setSelectedChoice(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  const studentCardModalElement = isCardModalOpen ? (
    <div
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setIsCardModalOpen(false);
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        zIndex: 9999,
        overflowY: 'auto',
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="dc-arcade-card-modal-title"
        style={{
          width: '100%',
          maxWidth: '880px',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#ffffff',
          borderRadius: '28px',
          padding: '28px 30px',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)',
          border: '1px solid #e2e8f0',
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', marginBottom: '22px' }}>
          <div>
            <span className="eyebrow">STUDENT ID &amp; GOAL</span>
            <h2 id="dc-arcade-card-modal-title" style={{ margin: '4px 0 6px', fontSize: '22px', color: '#1e293b' }}>
              학생증 · 목표 설정
            </h2>
            <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
              목표 대학과 사진을 입력하면 나만의 미래 대학생 학생증이 완성돼요.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCardModalOpen(false)}
            aria-label="닫기"
            style={{
              border: '1px solid #e2e8f0',
              background: '#f8fafc',
              borderRadius: '999px',
              width: '38px',
              height: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#475569',
              flexShrink: 0,
            }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={saveCardProfile}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '26px', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 700, color: '#334155' }}>
                이름
                <input
                  type="text"
                  value={draft.name ?? ''}
                  onChange={(event) => updateDraft('name', event.target.value)}
                  maxLength={20}
                  placeholder="이름을 입력해 줘"
                  style={modalInputStyle}
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 700, color: '#334155' }}>
                목표 대학
                <input
                  list="dc-arcade-university-options"
                  type="text"
                  value={draft.university || ''}
                  onChange={(event) => updateDraft('university', event.target.value)}
                  maxLength={40}
                  placeholder="예: 고려대학교"
                  style={modalInputStyle}
                />
                <datalist id="dc-arcade-university-options">
                  {universityOptions.map((university) => <option value={university} key={university} />)}
                </datalist>
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 700, color: '#334155' }}>
                목표 학과
                <input
                  type="text"
                  value={draft.major || ''}
                  onChange={(event) => updateDraft('major', event.target.value)}
                  maxLength={40}
                  placeholder="예: 컴퓨터소프트웨어학과"
                  style={modalInputStyle}
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 700, color: '#334155' }}>
                입학 예정 연도
                <input
                  type="number"
                  min="2026"
                  max="2035"
                  value={draft.admissionYear || ''}
                  onChange={(event) => updateDraft('admissionYear', event.target.value)}
                  placeholder="예: 2027"
                  style={modalInputStyle}
                />
              </label>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 700, color: '#334155' }}>
                <span>프로필 사진</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '9px 14px',
                      borderRadius: '12px',
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      color: '#334155',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      disabled={photoLoading}
                      style={{ display: 'none' }}
                    />
                    <Camera size={15} />
                    <span>{photoLoading ? '사진 처리 중...' : '사진 선택'}</span>
                  </label>
                  {draft.photo && (
                    <button
                      type="button"
                      onClick={() => updateDraft('photo', '')}
                      style={{
                        padding: '9px 13px',
                        borderRadius: '12px',
                        border: '1px solid #fecdd3',
                        background: '#fff1f2',
                        color: '#be123c',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      사진 삭제
                    </button>
                  )}
                </div>
                <small style={{ fontSize: '12px', fontWeight: 400, color: '#64748b' }}>
                  사진은 카드 크기에 맞춰 자동으로 줄여 저장해.
                </small>
              </div>

              {cardNotice && (
                <p role="status" style={{ margin: 0, fontSize: '13px', color: '#4f46e5', fontWeight: 600 }}>
                  {cardNotice}
                </p>
              )}
            </div>

            <div
              style={{
                background: '#f8fafc',
                borderRadius: '22px',
                padding: '20px',
                border: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '14px',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <span className="eyebrow" style={{ display: 'block', marginBottom: '2px' }}>YOUR FUTURE CAMPUS</span>
                <strong style={{ fontSize: '16px', color: '#1e293b' }}>미래 대학생 학생증</strong>
              </div>
              <div style={{ width: '100%' }}>
                <StudentIdCard profile={draft} />
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 16px',
                  borderRadius: '12px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#334155',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                학생증 인쇄하기 <FileText size={15} />
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px', paddingTop: '18px', borderTop: '1px solid #e2e8f0' }}>
            <button
              type="button"
              onClick={() => setIsCardModalOpen(false)}
              style={{
                padding: '11px 18px',
                borderRadius: '14px',
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#475569',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              취소
            </button>
            <button type="submit" style={primaryBtnStyle} disabled={photoLoading}>
              저장하기 <CheckCircle2 size={17} />
            </button>
          </div>
        </form>
      </section>
    </div>
  ) : null;

  const portalModal = typeof document !== 'undefined' && studentCardModalElement
    ? createPortal(studentCardModalElement, document.body)
    : studentCardModalElement;

  if (selectedFeature === 'yeot') {
    return (
      <div className="page-content subpage-content dc-arcade-game-page">
        <YeotGame universityName={universityName} onBack={returnToMenu} />
        {portalModal}
      </div>
    );
  }

  if (selectedFeature === 'charm') {
    const charmThemes = {
      yellow: {
        cardBg: '#fef08a',
        innerGlow: '#fef9c3',
        frameBorder: '#854d0e',
        textMain: '#a16207',
        sparkle: '#ca8a04',
        cornerFill: '#4ade80',
        badgeBg: '#fffbeb',
      },
      pink: {
        cardBg: '#ffd6e7',
        innerGlow: '#fff0f6',
        frameBorder: '#9d174d',
        textMain: '#be185d',
        sparkle: '#db2777',
        cornerFill: '#f9a8d4',
        badgeBg: '#fff1f5',
      },
      mint: {
        cardBg: '#ccf5e7',
        innerGlow: '#ecfdf5',
        frameBorder: '#115e59',
        textMain: '#0f766e',
        sparkle: '#0d9488',
        cornerFill: '#6ee7b7',
        badgeBg: '#f0fdf4',
      },
      lavender: {
        cardBg: '#e9d5ff',
        innerGlow: '#f5f3ff',
        frameBorder: '#5b21b6',
        textMain: '#6d28d9',
        sparkle: '#7c3aed',
        cornerFill: '#c4b5fd',
        badgeBg: '#f5f3ff',
      },
    };
    const theme = charmThemes[charmColor] || charmThemes.yellow;
    const activePreset = CHARM_PRESETS.find((item) => item.id === charmPresetId) || CHARM_PRESETS[0];

    return (
      <div className="page-content subpage-content dc-arcade-page">
        <div style={subHeaderBarStyle}>
          <button type="button" style={backBtnStyle} onClick={returnToMenu}>
            <ChevronLeft size={16} /> 오락실 목록으로
          </button>
          <span className="eyebrow">CUTE LUCKY CHARM</span>
        </div>

        <section style={panelCardStyle}>
          <h2 style={{ margin: '0 0 6px', fontSize: '22px' }}>🧧 나만의 합격 부적</h2>
          <p style={{ margin: '0 0 22px', color: '#64748b', fontSize: '14px' }}>
            드림캠퍼스 마스코트 7종 중 원하는 캐릭터를 골라 귀여운 합격 부적을 만들어 보세요!
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '28px', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <span style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '8px', color: '#334155' }}>
                  1. 부적 캐릭터 선택 (7종)
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {CHARM_CHARACTERS.map((char) => {
                    const selected = charmCharacterId === char.id;
                    return (
                      <button
                        key={char.id}
                        type="button"
                        onClick={() => setCharmCharacterId(char.id)}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '14px',
                          border: selected ? '2px solid #647aa3' : '1px solid #d8e0ea',
                          background: selected ? '#eef3fa' : '#ffffff',
                          fontSize: '13px',
                          fontWeight: selected ? 700 : 600,
                          color: '#1e293b',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        <span>{char.emoji}</span>
                        <span>{char.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
                  수험생 이름
                  <input
                    type="text"
                    value={charmName}
                    onChange={(e) => setCharmName(e.target.value)}
                    placeholder="예: 정연"
                    maxLength={12}
                    style={{ padding: '10px 13px', borderRadius: '12px', border: '1px solid #d8e0ea', fontSize: '14px' }}
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
                  목표 대학
                  <input
                    type="text"
                    value={charmUniv}
                    onChange={(e) => setCharmUniv(e.target.value)}
                    placeholder="예: 고려대학교"
                    maxLength={20}
                    style={{ padding: '10px 13px', borderRadius: '12px', border: '1px solid #d8e0ea', fontSize: '14px' }}
                  />
                </label>
              </div>

              <div>
                <span style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '8px', color: '#334155' }}>
                  2. 부적 문구 테마
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {CHARM_PRESETS.map((preset) => {
                    const selected = charmPresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setCharmPresetId(preset.id)}
                        style={{
                          padding: '7px 13px',
                          borderRadius: '999px',
                          border: selected ? '2px solid #647aa3' : '1px solid #d8e0ea',
                          background: selected ? '#eef3fa' : '#ffffff',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {preset.top} {preset.bottom}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '8px', color: '#334155' }}>
                  3. 부적 배경 컬러
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {[
                    { id: 'yellow', label: '행운 옐로우' },
                    { id: 'pink', label: '딸기우유 핑크' },
                    { id: 'mint', label: '세이지 민트' },
                    { id: 'lavender', label: '파스텔 라벤더' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCharmColor(opt.id)}
                      style={{
                        padding: '7px 12px',
                        borderRadius: '999px',
                        border: charmColor === opt.id ? '2px solid #647aa3' : '1px solid #d8e0ea',
                        background: charmColor === opt.id ? '#eef3fa' : '#ffffff',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div
              style={{
                background: '#ffffff',
                border: '2px solid #f1e8dc',
                borderRadius: '28px',
                padding: '22px 18px 24px',
                textAlign: 'center',
                boxShadow: '0 16px 34px rgba(15, 23, 42, 0.07)',
              }}
            >
              <svg
                viewBox="0 0 300 390"
                style={{ width: '100%', maxWidth: '280px', height: 'auto', display: 'block', margin: '0 auto' }}
                role="img"
                aria-label="선택한 캐릭터가 그려진 합격 부적 카드"
              >
                <rect
                  x="12"
                  y="12"
                  width="276"
                  height="366"
                  rx="14"
                  fill={theme.cardBg}
                  stroke={theme.frameBorder}
                  strokeWidth="4"
                />
                <path
                  d="M 52 28 L 248 28 Q 252 48 272 52 L 272 338 Q 252 342 248 362 L 52 362 Q 48 342 28 338 L 28 52 Q 48 48 52 28 Z"
                  fill="none"
                  stroke={theme.frameBorder}
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                {[
                  [39, 39],
                  [261, 39],
                  [39, 351],
                  [261, 351],
                ].map(([cx, cy], idx) => (
                  <g key={idx} transform={`translate(${cx}, ${cy})`} fill={theme.cornerFill} stroke={theme.frameBorder} strokeWidth="2.2">
                    <circle cx="-4.5" cy="-4.5" r="4.8" />
                    <circle cx="4.5" cy="-4.5" r="4.8" />
                    <circle cx="-4.5" cy="4.5" r="4.8" />
                    <circle cx="4.5" cy="4.5" r="4.8" />
                  </g>
                ))}
                <circle cx="150" cy="196" r="76" fill={theme.innerGlow} opacity="0.9" />
                <g fill="none" stroke={theme.sparkle} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M 88 122 Q 91 129 98 132 Q 91 135 88 142 Q 85 135 78 132 Q 85 129 88 122 Z" />
                  <path d="M 214 128 Q 217 135 224 138 Q 217 141 214 148 Q 211 141 204 138 Q 211 135 214 128 Z" />
                  <path d="M 82 248 Q 85 254 91 257 Q 85 260 82 266 Q 79 260 73 257 Q 79 254 82 248 Z" />
                  <path d="M 218 242 Q 221 248 227 251 Q 221 254 218 260 Q 215 254 209 251 Q 215 248 218 242 Z" />
                  <line x1="136" y1="112" x2="133" y2="103" />
                  <line x1="150" y1="109" x2="150" y2="99" />
                  <line x1="164" y1="112" x2="167" y2="103" />
                </g>
                <text
                  x="150"
                  y="82"
                  textAnchor="middle"
                  fontSize="34"
                  fontWeight="900"
                  fill={theme.textMain}
                  letterSpacing="0.08em"
                  fontFamily="sans-serif"
                >
                  {activePreset.top}
                </text>
                <CharmCharacterIllustration characterId={charmCharacterId} strokeColor={theme.frameBorder} />
                <text
                  x="150"
                  y="324"
                  textAnchor="middle"
                  fontSize="36"
                  fontWeight="900"
                  fill={theme.textMain}
                  letterSpacing="0.06em"
                  fontFamily="sans-serif"
                >
                  {activePreset.bottom}
                </text>
              </svg>

              <div
                style={{
                  marginTop: '14px',
                  padding: '12px 16px',
                  borderRadius: '18px',
                  background: theme.badgeBg,
                  border: '1px solid #eadfce',
                }}
              >
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#1e293b', marginBottom: '3px' }}>
                  🎓 {charmUniv.trim() || '목표 대학교'} · {charmName.trim() || '수험생'} 전용
                </div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: theme.textMain }}>
                  “{activePreset.slogan}”
                </div>
              </div>
            </div>
          </div>
        </section>
        {portalModal}
      </div>
    );
  }

  if (selectedFeature === 'fortune') {
    const fortune = FORTUNE_LIST[fortuneIndex];
    return (
      <div className="page-content subpage-content dc-arcade-page">
        <div style={subHeaderBarStyle}>
          <button type="button" style={backBtnStyle} onClick={returnToMenu}>
            <ChevronLeft size={16} /> 오락실 목록으로
          </button>
          <span className="eyebrow">TODAY&apos;S STUDY FORTUNE</span>
        </div>

        <section style={{ ...panelCardStyle, textAlign: 'center' }}>
          <div style={{ fontSize: '44px', marginBottom: '8px' }}>🔮</div>
          <h2 style={{ margin: '0 0 6px', fontSize: '22px' }}>오늘의 공부 운세</h2>
          <p style={{ margin: '0 0 22px', color: '#64748b', fontSize: '14px' }}>
            수정 구슬을 눌러 오늘의 학습 운세와 행운 아이템을 확인해 보세요. (총 10종)
          </p>

          {fortuneRevealed && (
            <div
              style={{
                maxWidth: '520px',
                margin: '0 auto 22px',
                padding: '24px',
                borderRadius: '20px',
                background: 'linear-gradient(145deg, #f6f3ff 0%, #eef4ff 100%)',
                border: '1px solid #d8d4f8',
              }}
            >
              <span style={{ display: 'inline-block', padding: '5px 12px', borderRadius: '999px', background: '#ffffff', color: '#5b4bc4', fontWeight: 700, fontSize: '12px', marginBottom: '10px' }}>
                {fortune.grade} · 키워드: {fortune.keyword}
              </span>
              <p style={{ margin: '0 0 14px', fontSize: '15px', lineHeight: 1.65, color: '#1e293b', fontWeight: 600 }}>
                {fortune.message}
              </p>
              <div style={{ fontSize: '13px', color: '#475569' }}>
                🍀 오늘의 행운 아이템: <strong>{fortune.luckyItem}</strong>
              </div>
            </div>
          )}

          <button type="button" style={primaryBtnStyle} onClick={drawFortune}>
            <Sparkles size={16} /> {fortuneRevealed ? '운세 다시 뽑기' : '오늘의 운세 확인하기'}
          </button>
        </section>
        {portalModal}
      </div>
    );
  }

  if (selectedFeature === 'roulette') {
    return (
      <div className="page-content subpage-content dc-arcade-page">
        <div style={subHeaderBarStyle}>
          <button type="button" style={backBtnStyle} onClick={returnToMenu}>
            <ChevronLeft size={16} /> 오락실 목록으로
          </button>
          <span className="eyebrow">LUCKY CHOICE PICKER</span>
        </div>

        <section style={{ ...panelCardStyle, textAlign: 'center' }}>
          <div style={{ fontSize: '42px', marginBottom: '8px' }}>🎯</div>
          <h2 style={{ margin: '0 0 6px', fontSize: '22px' }}>찍기 신 돌림판</h2>
          <p style={{ margin: '0 0 22px', color: '#64748b', fontSize: '14px' }}>
            1번부터 5번 선택지 중 오늘의 행운 번호를 뽑아보세요!
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {[1, 2, 3, 4, 5].map((num) => {
              const isSelected = pickedNumber === num;
              return (
                <div
                  key={num}
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '22px',
                    fontWeight: 800,
                    background: isSelected ? '#647aa3' : '#f1f5f9',
                    color: isSelected ? '#ffffff' : '#475569',
                    border: isSelected ? '2px solid #475b82' : '1px solid #e2e8f0',
                    transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                    transition: 'all 0.12s ease',
                  }}
                >
                  {num}
                </div>
              );
            })}
          </div>

          <button type="button" style={primaryBtnStyle} onClick={spinRoulette} disabled={isSpinning}>
            <RefreshCw size={16} /> {isSpinning ? '번호 고르는 중...' : '행운 번호 돌리기'}
          </button>
        </section>

        {showRoulettePopup && pickedNumber && (
          <div
            onClick={() => setShowRoulettePopup(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
              zIndex: 1000,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '420px',
                borderRadius: '28px',
                background: 'linear-gradient(160deg, #fff9fc 0%, #f3f7ff 55%, #f2fbf7 100%)',
                border: '2px solid #e2d9f3',
                padding: '32px 26px',
                textAlign: 'center',
                boxShadow: '0 24px 48px rgba(15, 23, 42, 0.18)',
                position: 'relative',
              }}
            >
              <button
                type="button"
                onClick={() => setShowRoulettePopup(false)}
                aria-label="팝업 닫기"
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  border: 'none',
                  background: 'rgba(255,255,255,0.85)',
                  borderRadius: '999px',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#64748b',
                }}
              >
                <X size={16} />
              </button>

              <div style={{ fontSize: '13px', fontWeight: 800, color: '#7c6bb0', letterSpacing: '0.08em', marginBottom: '10px' }}>
                ✨ LUCKY NUMBER PICKED ✨
              </div>

              <div
                style={{
                  width: '96px',
                  height: '96px',
                  margin: '0 auto 14px',
                  borderRadius: '28px',
                  background: 'linear-gradient(135deg, #ff9ebb 0%, #a5b4fc 100%)',
                  color: '#ffffff',
                  fontSize: '46px',
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 12px 24px rgba(165, 180, 252, 0.45)',
                }}
              >
                {pickedNumber}
              </div>

              <div style={{ fontSize: '26px', fontWeight: 900, color: '#1e293b', marginBottom: '8px', letterSpacing: '-0.02em' }}>
                🎉 {pickedNumber}번 당첨!!!!!!! 🎉
              </div>

              <p style={{ margin: '0 0 22px', fontSize: '14px', color: '#475569', lineHeight: 1.6 }}>
                {ROULETTE_COMMENTS[pickedNumber]}
              </p>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={spinRoulette}
                  style={{
                    padding: '11px 18px',
                    borderRadius: '14px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#334155',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  한 번 더 돌리기
                </button>
                <button
                  type="button"
                  onClick={() => setShowRoulettePopup(false)}
                  style={primaryBtnStyle}
                >
                  기운 받기 완료!
                </button>
              </div>
            </div>
          </div>
        )}
        {portalModal}
      </div>
    );
  }

  if (selectedFeature === 'letter') {
    return (
      <div className="page-content subpage-content dc-arcade-page">
        <div style={subHeaderBarStyle}>
          <button type="button" style={backBtnStyle} onClick={returnToMenu}>
            <ChevronLeft size={16} /> 오락실 목록으로
          </button>
          <span className="eyebrow">LETTER TO FUTURE ME</span>
        </div>

        <section
          style={{
            ...panelCardStyle,
            background: 'linear-gradient(180deg, #fffdf9 0%, #ffffff 100%)',
            border: '1px solid #eadfce',
            marginBottom: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <span style={{ fontSize: '26px' }}>💌</span>
            <h2 style={{ margin: 0, fontSize: '22px' }}>미래의 나에게 편지 쓰기</h2>
          </div>
          <p style={{ margin: '0 0 18px', color: '#64748b', fontSize: '14px' }}>
            작성한 편지는 비밀 봉투에 밀봉되어 보관됩니다. 봉투를 클릭해야 내용을 열어볼 수 있어요!
          </p>

          <form onSubmit={saveLetter} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input
              type="text"
              value={letterTitle}
              onChange={(e) => setLetterTitle(e.target.value)}
              placeholder={`봉투 겉면 제목 (예: ${defaultUniv} 합격 발표날 열어볼 편지)`}
              maxLength={40}
              style={{
                width: '100%',
                padding: '12px 15px',
                borderRadius: '14px',
                border: '1px solid #e2d8c8',
                background: '#fffcf7',
                fontSize: '14px',
                fontWeight: 600,
              }}
            />
            <textarea
              rows={4}
              value={letterText}
              onChange={(e) => setLetterText(e.target.value)}
              placeholder="미래의 나에게 전하고 싶은 비밀 응원 메시지를 적어보세요..."
              style={{
                width: '100%',
                padding: '14px 15px',
                borderRadius: '16px',
                border: '1px solid #e2d8c8',
                background: '#fffcf7',
                fontSize: '14px',
                lineHeight: 1.65,
                resize: 'vertical',
                fontFamily: 'inherit',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" style={primaryBtnStyle}>
                <Send size={15} /> 비밀 봉투에 봉인하기
              </button>
            </div>
          </form>
        </section>

        <section style={panelCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <strong style={{ fontSize: '16px', color: '#1e293b' }}>📮 비밀 편지 보관함 ({letters.length}통)</strong>
            <span style={{ fontSize: '12px', color: '#64748b' }}>봉투를 클릭하면 내용이 열립니다</span>
          </div>

          {letters.length === 0 ? (
            <div
              style={{
                padding: '28px',
                borderRadius: '18px',
                background: '#f8fafc',
                border: '1px dashed #cbd5e1',
                textAlign: 'center',
                color: '#94a3b8',
                fontSize: '13px',
              }}
            >
              아직 보관된 비밀 편지가 없습니다. 위에서 첫 편지를 봉인해 보세요!
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '14px' }}>
              {letters.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setOpenedLetter(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setOpenedLetter(item);
                  }}
                  style={{
                    padding: '18px',
                    borderRadius: '20px',
                    background: 'linear-gradient(145deg, #fff5f7 0%, #f6f3ff 100%)',
                    border: '1px solid #ebd9ea',
                    cursor: 'pointer',
                    position: 'relative',
                    boxShadow: '0 6px 16px rgba(100, 122, 163, 0.08)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 10px',
                        borderRadius: '999px',
                        background: '#ffffff',
                        color: '#9d4e6d',
                        fontSize: '11px',
                        fontWeight: 700,
                      }}
                    >
                      <Lock size={11} /> 비밀 봉인됨
                    </span>
                    <button
                      type="button"
                      onClick={(e) => deleteLetter(e, item.id)}
                      aria-label="편지 삭제"
                      style={{ border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div style={{ fontSize: '28px', marginBottom: '6px' }}>✉️</div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#1e293b', marginBottom: '4px' }}>
                    {item.title || `To. ${item.targetUniv} 합격한 나에게`}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    {item.createdAt} 작성 · 클릭해서 열어보기
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {openedLetter && (
          <div
            onClick={() => setOpenedLetter(null)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
              zIndex: 1000,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '480px',
                borderRadius: '26px',
                background: 'linear-gradient(180deg, #fffdf8 0%, #fff6f8 100%)',
                border: '2px solid #edd9e0',
                padding: '30px 26px',
                boxShadow: '0 24px 48px rgba(15, 23, 42, 0.18)',
                position: 'relative',
              }}
            >
              <button
                type="button"
                onClick={() => setOpenedLetter(null)}
                aria-label="편지 닫기"
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  border: 'none',
                  background: '#ffffff',
                  borderRadius: '999px',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#64748b',
                }}
              >
                <X size={16} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#a34e6d', fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>
                <MailOpen size={15} /> {openedLetter.createdAt}에 보낸 비밀 편지
              </div>

              <h3 style={{ margin: '0 0 16px', fontSize: '19px', color: '#1e293b' }}>
                {openedLetter.title || `To. ${openedLetter.targetUniv} 합격한 나에게`}
              </h3>

              <div
                style={{
                  padding: '18px',
                  borderRadius: '18px',
                  background: '#ffffff',
                  border: '1px solid #f0e2e7',
                  fontSize: '14px',
                  lineHeight: 1.75,
                  color: '#334155',
                  whiteSpace: 'pre-wrap',
                  marginBottom: '20px',
                  maxHeight: '280px',
                  overflowY: 'auto',
                }}
              >
                {openedLetter.content}
              </div>

              <div style={{ textAlign: 'right' }}>
                <button type="button" style={primaryBtnStyle} onClick={() => setOpenedLetter(null)}>
                  다시 봉투에 넣기
                </button>
              </div>
            </div>
          </div>
        )}
        {portalModal}
      </div>
    );
  }

  if (selectedFeature === 'break') {
    const mission = BREAK_MISSIONS[breakIndex];
    return (
      <div className="page-content subpage-content dc-arcade-page">
        <div style={subHeaderBarStyle}>
          <button type="button" style={backBtnStyle} onClick={returnToMenu}>
            <ChevronLeft size={16} /> 오락실 목록으로
          </button>
          <span className="eyebrow">5-MINUTE REFRESH</span>
        </div>

        <section style={{ ...panelCardStyle, textAlign: 'center' }}>
          <div style={{ fontSize: '44px', marginBottom: '8px' }}>☁️</div>
          <h2 style={{ margin: '0 0 6px', fontSize: '22px' }}>5분 휴식 뽑기</h2>
          <p style={{ margin: '0 0 22px', color: '#64748b', fontSize: '14px' }}>
            머리가 지칠 땐 5분만 가볍게 리프레시하고 돌아오세요.
          </p>

          {breakRevealed && (
            <div
              style={{
                maxWidth: '500px',
                margin: '0 auto 22px',
                padding: '24px',
                borderRadius: '20px',
                background: '#fffbeb',
                border: '1px solid #fde68a',
              }}
            >
              <div style={{ fontSize: '36px', marginBottom: '8px' }}>{mission.emoji}</div>
              <strong style={{ display: 'block', fontSize: '17px', color: '#1e293b', marginBottom: '8px' }}>
                {mission.title}
              </strong>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>{mission.tip}</p>
            </div>
          )}

          <button type="button" style={primaryBtnStyle} onClick={drawBreakMission}>
            <Sparkles size={16} /> {breakRevealed ? '다른 휴식 미션 뽑기' : '5분 휴식 미션 뽑기'}
          </button>
        </section>
        {portalModal}
      </div>
    );
  }

  if (selectedFeature === 'ox-quiz') {
    const currentQuiz = OX_QUIZ_LIST[quizIndex];
    const isCorrect = selectedChoice === currentQuiz.answer;

    return (
      <div className="page-content subpage-content dc-arcade-page">
        <div style={subHeaderBarStyle}>
          <button type="button" style={backBtnStyle} onClick={returnToMenu}>
            <ChevronLeft size={16} /> 오락실 목록으로
          </button>
          <span className="eyebrow">EXAM MIND OX QUIZ</span>
        </div>

        <section style={{ ...panelCardStyle, textAlign: 'center' }}>
          <div style={{ fontSize: '42px', marginBottom: '8px' }}>🧠</div>
          <h2 style={{ margin: '0 0 6px', fontSize: '22px' }}>수능 마인드 OX 퀴즈</h2>

          {quizFinished ? (
            <div style={{ maxWidth: '480px', margin: '18px auto 0' }}>
              <div
                style={{
                  padding: '26px',
                  borderRadius: '22px',
                  background: 'linear-gradient(145deg, #f5f3ff 0%, #eef6ff 100%)',
                  border: '1px solid #d9d6fe',
                  marginBottom: '20px',
                }}
              >
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#6366f1', marginBottom: '6px' }}>
                  QUIZ COMPLETE
                </div>
                <div style={{ fontSize: '30px', fontWeight: 900, color: '#1e293b', marginBottom: '8px' }}>
                  {OX_QUIZ_LIST.length}문제 중 {quizScore}문제 정답!
                </div>
                <p style={{ margin: 0, fontSize: '14px', color: '#475569' }}>
                  {quizScore >= 4
                    ? '완벽한 실전 마인드! 시험장에서도 흔들리지 않을 거예요 ✨'
                    : '좋아요! 오늘 확인한 실전 꿀팁만 기억해도 점수 쑥 올라갑니다 💪'}
                </p>
              </div>
              <button type="button" style={primaryBtnStyle} onClick={resetOxQuiz}>
                <RefreshCw size={15} /> 처음부터 다시 풀기
              </button>
            </div>
          ) : (
            <>
              <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: '14px' }}>
                문제 {quizIndex + 1} / {OX_QUIZ_LIST.length} · 현재 정답 {quizScore}개
              </p>

              <div
                style={{
                  maxWidth: '580px',
                  margin: '0 auto 22px',
                  padding: '24px',
                  borderRadius: '20px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  fontSize: '16px',
                  fontWeight: 700,
                  lineHeight: 1.65,
                  color: '#1e293b',
                }}
              >
                Q{quizIndex + 1}. {currentQuiz.question}
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginBottom: '20px' }}>
                {['O', 'X'].map((choice) => {
                  const active = selectedChoice === choice;
                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => handleOxSelect(choice)}
                      disabled={selectedChoice !== null}
                      style={{
                        width: '96px',
                        height: '84px',
                        borderRadius: '22px',
                        fontSize: '32px',
                        fontWeight: 900,
                        cursor: selectedChoice ? 'default' : 'pointer',
                        border: active ? '3px solid #647aa3' : '1px solid #cbd5e1',
                        background: active
                          ? choice === 'O' ? '#e0f2fe' : '#ffe4e6'
                          : '#ffffff',
                        color: choice === 'O' ? '#0284c7' : '#e11d48',
                        boxShadow: '0 6px 16px rgba(15, 23, 42, 0.05)',
                      }}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>

              {selectedChoice !== null && (
                <div
                  style={{
                    maxWidth: '560px',
                    margin: '0 auto 20px',
                    padding: '18px 20px',
                    borderRadius: '18px',
                    background: isCorrect ? '#ecfdf5' : '#fff1f2',
                    border: `1px solid ${isCorrect ? '#a7f3d0' : '#fecdd3'}`,
                    textAlign: 'left',
                  }}
                >
                  <strong style={{ display: 'block', fontSize: '15px', color: isCorrect ? '#047857' : '#be123c', marginBottom: '6px' }}>
                    {isCorrect ? '⭕ 정답입니다!' : `❌ 아쉽네요! 정답은 ${currentQuiz.answer}입니다.`}
                  </strong>
                  <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
                    {currentQuiz.explanation}
                  </p>
                </div>
              )}

              {selectedChoice !== null && (
                <button type="button" style={primaryBtnStyle} onClick={handleNextOx}>
                  {quizIndex + 1 >= OX_QUIZ_LIST.length ? '결과 확인하기' : '다음 문제로'} <ArrowRight size={15} />
                </button>
              )}
            </>
          )}
        </section>
        {portalModal}
      </div>
    );
  }

  if (selectedFeature === 'stamps') {
    const completedCount = STAMP_TARGETS.filter((item) => collectedStamps.includes(item.id)).length;
    const isAllCollected = completedCount === STAMP_TARGETS.length;

    return (
      <div className="page-content subpage-content dc-arcade-page">
        <div style={subHeaderBarStyle}>
          <button type="button" style={backBtnStyle} onClick={returnToMenu}>
            <ChevronLeft size={16} /> 오락실 목록으로
          </button>
          <span className="eyebrow">CHEER UP STAMP BOARD</span>
        </div>

        <section style={panelCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
            <div>
              <h2 style={{ margin: '0 0 6px', fontSize: '22px' }}>🏅 합격 기운 스탬프 판</h2>
              <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>
                오락실 콘텐츠 8종을 체험할 때마다 합격 응원 도장이 자동으로 찍혀요!
              </p>
            </div>
            <div
              style={{
                padding: '10px 18px',
                borderRadius: '999px',
                background: isAllCollected ? '#fef3c7' : '#eef3fa',
                color: isAllCollected ? '#b45309' : '#4a5f87',
                fontWeight: 800,
                fontSize: '14px',
              }}
            >
              합격 기운 {completedCount} / {STAMP_TARGETS.length}개 수집
            </div>
          </div>

          {isAllCollected && (
            <div
              style={{
                padding: '18px 20px',
                borderRadius: '18px',
                background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
                border: '1px solid #fde68a',
                marginBottom: '20px',
                fontWeight: 700,
                color: '#92400e',
                fontSize: '14px',
              }}
            >
              🎉 축하합니다! 모든 오락실 스탬프를 모아 <strong>{defaultUniv} 합격 기운 100% 충전</strong>이 완료되었습니다!
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '14px' }}>
            {STAMP_TARGETS.map((item) => {
              const stamped = collectedStamps.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openFeature(item.id)}
                  style={{
                    padding: '18px',
                    borderRadius: '20px',
                    border: stamped ? '2px solid #86efac' : '1px dashed #cbd5e1',
                    background: stamped ? 'linear-gradient(145deg, #f0fdf4 0%, #ecfdf5 100%)' : '#f8fafc',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '26px' }}>{item.emoji}</span>
                    {stamped ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '999px', background: '#16a34a', color: '#ffffff', fontSize: '11px', fontWeight: 800 }}>
                        <CheckCircle2 size={12} /> 합격 도장 완료
                      </span>
                    ) : (
                      <span style={{ padding: '4px 10px', borderRadius: '999px', background: '#e2e8f0', color: '#64748b', fontSize: '11px', fontWeight: 700 }}>
                        미획득 · 눌러보기
                      </span>
                    )}
                  </div>
                  <strong style={{ fontSize: '15px', color: '#1e293b' }}>{item.title}</strong>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>
                    {stamped ? '기운 충전 완료! 다시 열기 →' : '클릭해서 체험하고 도장 받기 →'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
        {portalModal}
      </div>
    );
  }

  return (
    <div className="page-content subpage-content dc-arcade-page">
      <div className="breadcrumb">DREAM CAMPUS <ChevronRight size={14} /> ARCADE</div>

      <section className="subpage-hero dc-arcade-hero">
        <div className="subpage-icon"><Gamepad2 size={30} /></div>
        <div>
          <span className="eyebrow">ARCADE &amp; CHEER UP</span>
          <h1>오락실 / 합격 응원</h1>
          <p>
            {hasUniversity
              ? `${universityName}을(를) 향한 너의 꿈을 응원해요! 잠깐 쉬어가도 괜찮아요.`
              : '공부하다 지칠 때, 잠깐 쉬어가며 작은 즐거움을 찾아봐요!'}
          </p>
        </div>
      </section>

      <div className="dc-arcade-section-heading">
        <div>
          <span className="eyebrow">CHOOSE YOUR CONTENT</span>
          <h2>무엇을 해볼까?</h2>
        </div>
        <span className="dc-arcade-section-note">가볍게 즐기는 합격 응원 콘텐츠</span>
      </div>

      <section className="dc-arcade-card-grid" aria-label="오락실 세부 메뉴">
        {ARCADE_MENU_ITEMS.map((item) => (
          <button
            type="button"
            key={item.id}
            className={`dc-arcade-feature-card tone-${item.tone} ${item.available ? 'is-available' : 'is-coming'}`}
            onClick={() => openFeature(item.id)}
            aria-label={`${item.title} 시작`}
          >
            <span className="dc-arcade-card-topline">
              <span className="dc-arcade-emoji" aria-hidden="true">{item.emoji}</span>
              <span className={`dc-arcade-status ${item.available ? 'ready' : ''}`}>{item.status}</span>
            </span>
            <strong>{item.title}</strong>
            <span className="dc-arcade-card-description">{item.description}</span>
            <span className="dc-arcade-card-action">
              {item.actionText || '게임 시작하기'}
              <ArrowRight size={15} />
            </span>
          </button>
        ))}
      </section>

      <p className="dc-arcade-note">※ 오락실 콘텐츠는 공부와 입시 사이에 잠깐 즐기는 응원용 기능입니다.</p>

      {portalModal}
    </div>
  );
}