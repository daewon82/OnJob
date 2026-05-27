import type { SurveyQuestion, UserType } from '@/types'

// 공통 질문 (모든 유형)
const COMMON_QUESTIONS: SurveyQuestion[] = [
  {
    id: 'interest_fields',
    text: '관심 있는 분야를 모두 골라주세요',
    type: 'multi',
    options: ['IT/기술', '디자인/예술', '경영/비즈니스', '교육', '의료/헬스케어', '미디어/콘텐츠', '사회/복지', '과학/연구', '금융/경제', '법률/행정'],
    userTypes: 'all',
    required: true,
  },
  {
    id: 'liked_activities',
    text: '가장 좋아하는 활동은 무엇인가요?',
    type: 'single',
    options: ['사람들과 대화하고 협력하기', '혼자 집중해서 만들기', '데이터 분석하고 정리하기', '아이디어 내고 기획하기', '가르치고 설명하기', '문제를 찾고 해결하기'],
    userTypes: 'all',
    required: true,
  },
  {
    id: 'disliked_activities',
    text: '가장 하기 싫은 활동은 무엇인가요?',
    type: 'single',
    options: ['반복적인 단순 작업', '많은 사람 앞에서 발표', '빡빡한 마감 기한', '끊임없는 대인 관계', '혼자 오래 일하기', '불확실한 결과물'],
    userTypes: 'all',
    required: true,
  },
  {
    id: 'personality',
    text: '나의 성격은 어느 쪽에 가깝나요?',
    type: 'slider',
    sliderMin: '내향적 (혼자가 편해요)',
    sliderMax: '외향적 (사람이 에너지예요)',
    userTypes: 'all',
    required: true,
  },
  {
    id: 'work_preference',
    text: '어떤 방식으로 일하는 걸 선호하나요?',
    type: 'single',
    options: ['명확한 지시와 체계적인 프로세스', '자유롭게 창의적으로', '팀과 함께 협업하며', '결과로 평가받는 자율적 방식'],
    userTypes: 'all',
    required: true,
  },
  {
    id: 'stress_factors',
    text: '어떤 상황에서 가장 스트레스를 받나요? (모두 선택)',
    type: 'multi',
    options: ['과도한 야근과 과부하', '불명확한 업무 지시', '대인 갈등', '성과 압박', '단조롭고 변화 없는 업무', '불안정한 고용 상태'],
    userTypes: 'all',
    required: true,
  },
  {
    id: 'goal',
    text: '지금 가장 원하는 것은 무엇인가요?',
    type: 'single',
    options: ['내가 잘 맞는 직업 찾기', '안정적인 직장 얻기', '높은 연봉 달성', '의미 있는 일 하기', '워라밸 챙기기'],
    userTypes: 'all',
    required: true,
  },
]

// 학생 추가 질문
const STUDENT_QUESTIONS: SurveyQuestion[] = [
  {
    id: 'liked_subjects',
    text: '좋아하는 과목을 모두 골라주세요',
    type: 'multi',
    options: ['수학', '과학', '국어/문학', '영어', '사회/역사', '미술/음악', '체육', '컴퓨터/정보'],
    userTypes: ['student'],
    required: true,
  },
  {
    id: 'disliked_subjects',
    text: '싫어하는 과목을 모두 골라주세요',
    type: 'multi',
    options: ['수학', '과학', '국어/문학', '영어', '사회/역사', '미술/음악', '체육', '컴퓨터/정보'],
    userTypes: ['student'],
    required: true,
  },
  {
    id: 'school_activities',
    text: '참여 중인 학교 활동이 있나요? (모두 선택)',
    type: 'multi',
    options: ['학생회', '동아리', '교내 대회', '봉사활동', '아르바이트', '해당 없음'],
    userTypes: ['student'],
    required: true,
  },
  {
    id: 'hobby',
    text: '가장 즐기는 취미는 무엇인가요?',
    type: 'single',
    options: ['게임/e스포츠', '그림/디자인', '음악/악기', '독서/글쓰기', '스포츠/운동', '요리/베이킹', '코딩/개발', '영상 제작'],
    userTypes: ['student'],
    required: true,
  },
]

// 취준생 추가 질문
const JOBSEEKER_QUESTIONS: SurveyQuestion[] = [
  {
    id: 'major',
    text: '전공 계열이 어떻게 되나요?',
    type: 'single',
    options: ['이공계 (CS/공학/자연과학)', '경상계 (경영/경제/회계)', '인문계 (어문/사학/철학)', '예체능계', '사회과학계', '의약계', '교육계', '기타/비전공'],
    userTypes: ['jobseeker'],
    required: true,
  },
  {
    id: 'certificates',
    text: '보유한 자격증이 있나요? (모두 선택)',
    type: 'multi',
    options: ['정보처리기사', '토익/오픽', '운전면허', '한국사', '컴퓨터활용능력', 'ADsP/SQLD', '없음'],
    userTypes: ['jobseeker'],
    required: true,
  },
  {
    id: 'project_experience',
    text: '프로젝트 경험이 있나요?',
    type: 'single',
    options: ['없음', '1개 (팀/개인 불문)', '2~3개', '4개 이상'],
    userTypes: ['jobseeker'],
    required: true,
  },
  {
    id: 'interested_jobs',
    text: '관심 있는 직무를 모두 골라주세요',
    type: 'multi',
    options: ['개발자 (프론트/백엔드/앱)', '데이터 분석/AI', 'UX/UI 디자이너', '기획/PM', '마케터', '영업/세일즈', '인사/총무', '회계/재무'],
    userTypes: ['jobseeker'],
    required: true,
  },
]

// 이직 준비자 추가 질문
const CAREER_CHANGER_QUESTIONS: SurveyQuestion[] = [
  {
    id: 'current_job',
    text: '현재 어떤 직무를 맡고 있나요?',
    type: 'single',
    options: ['개발자', '디자이너', '기획/PM', '마케터', '영업/세일즈', '인사/HR', '회계/재무', '운영/관리', '기타'],
    userTypes: ['career_changer'],
    required: true,
  },
  {
    id: 'work_years',
    text: '현재 경력은 몇 년인가요?',
    type: 'single',
    options: ['1년 미만', '1~3년', '3~5년', '5~10년', '10년 이상'],
    userTypes: ['career_changer'],
    required: true,
  },
  {
    id: 'desired_salary',
    text: '희망 연봉 범위가 어떻게 되나요?',
    type: 'single',
    options: ['3,000만원 이하', '3,000~4,000만원', '4,000~5,000만원', '5,000~7,000만원', '7,000만원 이상'],
    userTypes: ['career_changer'],
    required: true,
  },
  {
    id: 'hated_tasks',
    text: '절대 하기 싫은 업무를 모두 골라주세요',
    type: 'multi',
    options: ['잦은 야근', '고객 민원 대응', '반복적 데이터 입력', '대규모 발표/PT', '코드 작업', '영업/설득', '관리 감독 업무'],
    userTypes: ['career_changer'],
    required: true,
  },
]

export function getQuestionsForType(userType: UserType): SurveyQuestion[] {
  const typeQuestions: Record<UserType, SurveyQuestion[]> = {
    student: STUDENT_QUESTIONS,
    jobseeker: JOBSEEKER_QUESTIONS,
    career_changer: CAREER_CHANGER_QUESTIONS,
  }
  return [...COMMON_QUESTIONS, ...typeQuestions[userType]]
}
