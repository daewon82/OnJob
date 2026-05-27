import type { UserType } from '@/types'

export interface MissionTemplate {
  title: string
  description: string
  period: 'today' | 'week' | 'month'
  estimated_time: string
  hint: string
  day: number
}

// claude.md 섹션 10 + 핵심 원칙 5 기반 미션 템플릿
const MISSION_TEMPLATES: Record<string, MissionTemplate[]> = {
  'UX 디자이너': [
    {
      day: 1, period: 'today',
      title: '앱 3개 사용하고 불편한 점 기록하기',
      description: '평소 자주 쓰는 앱 3개를 열어 사용하면서, 불편하거나 이상하다고 느낀 점을 5개 이상 메모에 적어보세요.',
      estimated_time: '30분',
      hint: '메모앱이나 노션을 활용하면 편해요. "버튼이 너무 작다", "이 흐름이 헷갈린다" 같은 짧은 메모도 충분해요.',
    },
    {
      day: 2, period: 'week',
      title: 'Figma 기초 튜토리얼 영상 1개 보기',
      description: 'YouTube에서 "Figma 기초" 또는 "Figma 입문"을 검색해 30분 이내 영상을 하나 완주하세요.',
      estimated_time: '40분',
      hint: '무료로 배울 수 있어요. 영상 보면서 Figma 무료 계정을 만들어두면 좋아요.',
    },
    {
      day: 3, period: 'week',
      title: '좋아하는 앱 UI 스크린샷 5장 수집하기',
      description: '자신이 예쁘다고 느끼는 앱 화면을 5장 이상 캡처하고, 각각 왜 좋은지 한 줄씩 적어보세요.',
      estimated_time: '20분',
      hint: 'Pinterest나 Dribbble에서도 좋은 레퍼런스를 찾을 수 있어요.',
    },
    {
      day: 7, period: 'month',
      title: '앱 화면 하나를 Figma로 따라 만들기',
      description: '좋아하는 앱의 화면 1개를 Figma로 직접 따라 만들어보세요. 완성도보다 시도가 중요해요.',
      estimated_time: '2시간',
      hint: '완벽하게 만들 필요 없어요. 레이아웃과 색상만 비슷하게 해도 충분해요.',
    },
    {
      day: 14, period: 'month',
      title: '사용자 인터뷰 시뮬레이션 해보기',
      description: '주변 친구/가족에게 앱을 사용해보게 하고, 관찰하면서 메모해보세요. 5~10분이면 충분해요.',
      estimated_time: '30분',
      hint: '"뭐가 불편해?" 대신 "이 화면에서 뭘 하려고 했어?"라고 물어보는 게 더 좋아요.',
    },
  ],

  '서비스 기획자': [
    {
      day: 1, period: 'today',
      title: '즐겨쓰는 서비스 유저 플로우 그려보기',
      description: '자주 쓰는 앱이나 웹서비스에서 한 가지 기능(예: 상품 주문)을 사용하는 모든 단계를 종이에 그려보세요.',
      estimated_time: '25분',
      hint: '네모(화면) → 화살표(이동) 방식으로 그리면 돼요. 완성도보다 논리적 흐름이 중요해요.',
    },
    {
      day: 2, period: 'week',
      title: '기능 하나의 간단한 PRD 작성해보기',
      description: '"로그인 기능"이나 "검색 기능" 같은 간단한 기능의 요구사항 문서(PRD)를 노션이나 메모앱에 작성해보세요.',
      estimated_time: '45분',
      hint: '구성: 목적, 대상 사용자, 주요 기능, 예외 케이스. 1~2페이지면 충분해요.',
    },
    {
      day: 3, period: 'week',
      title: '경쟁 서비스 2개 비교 분석하기',
      description: '비슷한 서비스 2개(예: 배달의민족 vs 쿠팡이츠)를 비교하며 차이점과 각각의 강약점을 정리해보세요.',
      estimated_time: '40분',
      hint: '표 형식으로 정리하면 깔끔해요. UX, 기능, 가격, 타겟 기준으로 비교해보세요.',
    },
    {
      day: 7, period: 'month',
      title: '나만의 서비스 아이디어 1페이지로 정리하기',
      description: '불편했던 경험을 해결하는 간단한 서비스 아이디어를 문제-솔루션-타겟 구조로 1페이지에 정리해보세요.',
      estimated_time: '1시간',
      hint: '완전히 새로운 게 아니어도 돼요. "기존 서비스의 불편한 점을 개선한다면?" 으로 시작해보세요.',
    },
    {
      day: 14, period: 'month',
      title: '실제 PM 채용공고 3개 분석하기',
      description: '원하는 회사 3곳의 PM/기획자 JD를 읽고, 공통 키워드와 내가 부족한 역량을 정리해보세요.',
      estimated_time: '30분',
      hint: '로켓펀치, 원티드, 링크드인에서 찾을 수 있어요.',
    },
  ],

  '데이터 분석가': [
    {
      day: 1, period: 'today',
      title: '엑셀 피벗 테이블로 간단한 분석 해보기',
      description: '아무 데이터(가계부, 출석부 등)나 엑셀에 입력하고 피벗 테이블로 요약 분석을 만들어보세요.',
      estimated_time: '30분',
      hint: '데이터가 없으면 구글에서 "샘플 데이터 CSV"를 검색해 무료 데이터를 받아보세요.',
    },
    {
      day: 2, period: 'week',
      title: '데이터 시각화 사례 5개 찾아 분석하기',
      description: 'Google Trends나 Our World in Data에서 흥미로운 차트 5개를 찾아 "어떤 인사이트를 전달하는지" 정리해보세요.',
      estimated_time: '35분',
      hint: '좋은 시각화는 데이터를 한눈에 이해하게 해줘요. 어떤 차트 유형이 어떤 데이터에 적합한지 봐보세요.',
    },
    {
      day: 3, period: 'week',
      title: 'SQL 기초 쿼리 10개 작성해보기',
      description: 'W3Schools SQL Tutorial 또는 SQLZoo에서 SELECT, WHERE, GROUP BY를 사용한 쿼리 10개를 직접 작성해보세요.',
      estimated_time: '1시간',
      hint: '무료로 브라우저에서 바로 실습할 수 있어요. 틀려도 괜찮아요, 고치면서 배우는 거예요.',
    },
    {
      day: 7, period: 'month',
      title: '공개 데이터로 간단한 분석 리포트 만들기',
      description: '공공데이터포털에서 관심 있는 데이터를 받아 엑셀이나 구글 스프레드시트로 분석하고 차트 3개 이상을 포함한 리포트를 만들어보세요.',
      estimated_time: '2시간',
      hint: '날씨, 교통사고, 편의점 현황 등 재미있는 데이터가 많아요.',
    },
    {
      day: 14, period: 'month',
      title: 'Python pandas로 데이터 불러오기 실습',
      description: 'Google Colab (무료)에서 pandas를 사용해 CSV 파일을 불러오고 기본 통계(평균, 최대, 최소)를 출력해보세요.',
      estimated_time: '1.5시간',
      hint: 'Colab은 설치 없이 브라우저에서 바로 Python을 실행할 수 있어요.',
    },
  ],

  '프론트엔드 개발자': [
    {
      day: 1, period: 'today',
      title: 'HTML로 나만의 소개 페이지 만들기',
      description: 'VS Code나 메모장에서 HTML 파일을 만들고, 자기소개 텍스트와 이미지가 포함된 간단한 페이지를 만들어보세요.',
      estimated_time: '40분',
      hint: '브라우저에서 직접 열면 결과를 볼 수 있어요. 완성도보다 직접 만들어보는 경험이 중요해요.',
    },
    {
      day: 2, period: 'week',
      title: 'CSS로 버튼 5가지 스타일 만들기',
      description: '같은 버튼을 색상, 크기, 모양, hover 효과를 달리해서 5가지 버전으로 만들어보세요.',
      estimated_time: '45분',
      hint: 'CodePen (codepen.io)을 사용하면 설치 없이 바로 실습할 수 있어요.',
    },
    {
      day: 3, period: 'week',
      title: 'JavaScript로 간단한 투두리스트 만들기',
      description: '텍스트를 입력하고 추가/삭제할 수 있는 할 일 목록을 JavaScript로 만들어보세요.',
      estimated_time: '1시간',
      hint: '기능이 단순할수록 좋아요. 예쁘게 만들기보다 동작하게 만드는 것이 먼저예요.',
    },
    {
      day: 7, period: 'month',
      title: 'React로 카운터 앱 만들기',
      description: 'Create React App이나 StackBlitz에서 +/-버튼으로 숫자를 조작하는 카운터 앱을 만들어보세요.',
      estimated_time: '1.5시간',
      hint: 'useState 하나만 알면 만들 수 있어요. React 공식 문서의 첫 번째 튜토리얼을 따라해보세요.',
    },
    {
      day: 14, period: 'month',
      title: 'GitHub에 첫 프로젝트 올리기',
      description: '지금까지 만든 결과물 중 하나를 GitHub 레포에 올리고 README.md를 작성해보세요.',
      estimated_time: '1시간',
      hint: 'GitHub 무료 계정으로 충분해요. 레포 이름은 영어 소문자로 작성해요.',
    },
  ],

  '마케터': [
    {
      day: 1, period: 'today',
      title: '광고 3개 분석해서 공통점 찾기',
      description: '유튜브나 인스타그램에서 광고 3개를 의도적으로 보고, 각각 어떤 감정을 자극하는지 적어보세요.',
      estimated_time: '25분',
      hint: '"이 광고는 왜 나한테 나왔을까?" 도 생각해보면 타겟팅 원리를 이해할 수 있어요.',
    },
    {
      day: 2, period: 'week',
      title: '브랜드 하나 골라 SNS 전략 분석하기',
      description: '좋아하는 브랜드의 인스타그램 계정을 팔로우하고, 최근 게시물 10개의 패턴을 정리해보세요.',
      estimated_time: '40분',
      hint: '어떤 요일에 올리는지, 어떤 톤앤매너인지, 어떤 CTa를 쓰는지 분석해보세요.',
    },
    {
      day: 3, period: 'week',
      title: '내가 좋아하는 제품 카피라이팅 써보기',
      description: '좋아하는 제품을 20대에게 팔기 위한 광고 카피 3가지를 작성해보세요.',
      estimated_time: '30분',
      hint: '짧고 강렬한 카피, 감성적인 카피, 혜택 중심 카피 각각 1개씩 써보세요.',
    },
    {
      day: 7, period: 'month',
      title: '간단한 콘텐츠 캘린더 만들기',
      description: '가상의 브랜드 SNS를 위해 2주치 포스팅 계획(무엇을, 언제, 왜)을 표로 만들어보세요.',
      estimated_time: '1시간',
      hint: '실제 브랜드가 아니어도 돼요. 포트폴리오로도 쓸 수 있어요.',
    },
    {
      day: 14, period: 'month',
      title: 'Google Analytics 기초 실습하기',
      description: 'GA4 데모 계정(무료)을 통해 사용자 행동 데이터를 읽고 인사이트 3가지를 정리해보세요.',
      estimated_time: '1시간',
      hint: '"Google Analytics 데모 계정"으로 검색하면 실제 데이터로 실습할 수 있어요.',
    },
  ],

  '교육자/강사': [
    {
      day: 1, period: 'today',
      title: '내가 잘 아는 것 5분 설명 준비하기',
      description: '나만 알고 있는 지식이나 취미를 완전히 모르는 사람에게 5분 안에 설명하는 스크립트를 작성해보세요.',
      estimated_time: '25분',
      hint: '"초등학생도 이해할 수 있게"가 기준이에요. 전문 용어를 쓰지 말고 비유를 활용해보세요.',
    },
    {
      day: 2, period: 'week',
      title: '유튜브 강의 하나 보면서 강의 평가하기',
      description: '좋아하는 분야의 유튜브 강의를 보면서 "무엇이 이해를 도왔는지", "무엇이 헷갈렸는지"를 기록해보세요.',
      estimated_time: '40분',
      hint: '내가 강사라면 어떻게 달리 설명했을지도 함께 적어보세요.',
    },
    {
      day: 3, period: 'week',
      title: '1시간짜리 수업 계획서 초안 작성하기',
      description: '자신이 잘 아는 주제로 1시간짜리 수업 계획서를 작성해보세요. 도입-전개-마무리 구조로.',
      estimated_time: '45분',
      hint: '학습 목표(배우고 나면 무엇을 할 수 있는가)를 먼저 써야 나머지가 쉬워져요.',
    },
    {
      day: 7, period: 'month',
      title: '주변 사람에게 실제로 5분 강의해보기',
      description: '작성한 스크립트를 활용해 친구, 가족, 동료에게 5분간 직접 강의해보고 피드백을 받아보세요.',
      estimated_time: '30분',
      hint: '완벽하지 않아도 괜찮아요. 실제 청중의 반응을 보는 게 핵심이에요.',
    },
    {
      day: 14, period: 'month',
      title: 'Notion에 나만의 강의 자료 페이지 만들기',
      description: '알고 있는 지식을 정리한 노션 페이지 하나를 만들어보세요. 이미지, 표, 예시를 포함해서.',
      estimated_time: '1시간',
      hint: '포트폴리오 역할도 할 수 있어요. 공개 링크로 공유할 수 있도록 만들어두면 좋아요.',
    },
  ],
}

export function getMissionTemplates(career: string): MissionTemplate[] {
  return MISSION_TEMPLATES[career] ?? MISSION_TEMPLATES['서비스 기획자']
}

// 유형별 실전 경험 추천 (claude.md 섹션 10)
export const REAL_EXPERIENCE_BY_TYPE: Record<UserType, string[]> = {
  student: ['학생회 참여', '관련 동아리 가입', '학교 프로젝트 활용', '교내 공모전 도전'],
  jobseeker: ['관련 인턴십 지원', '미니 포트폴리오 프로젝트', '오픈소스 기여', '스터디 참여'],
  career_changer: ['사이드 프로젝트 시작', '현직자 커피챗 요청', '관련 자격증 취득', '온라인 강의 수강'],
}
