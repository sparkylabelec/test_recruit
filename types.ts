
export interface Education {
  year: string;
  month: string;
  schoolMajor: string;
  certifications: string;
}

export interface Career {
  fromYear: string;
  fromMonth: string;
  toYear: string;
  toMonth: string;
  companyDept: string;
  duties: string;
}

export interface ApplicationForm {
  name: string;
  gender: '남' | '여' | '';
  birthYear: string;
  birthMonth: string;
  birthDay: string;
  address: string;
  phone: string;
  email: string;
  photo: string | null;
  educations: Education[];
  careers: Career[];
  selfIntro: string;
  appliedField: string;
  desiredSalary: string;
  applyDate: string;
}

export const INITIAL_FORM_STATE: ApplicationForm = {
  name: '',
  gender: '',
  birthYear: '',
  birthMonth: '',
  birthDay: '',
  address: '',
  phone: '',
  email: '',
  photo: null,
  educations: [
    { year: '', month: '', schoolMajor: '', certifications: '' },
    { year: '', month: '', schoolMajor: '', certifications: '' },
    { year: '', month: '', schoolMajor: '', certifications: '' },
  ],
  careers: [
    { fromYear: '', fromMonth: '', toYear: '', toMonth: '', companyDept: '', duties: '' },
    { fromYear: '', fromMonth: '', toYear: '', toMonth: '', companyDept: '', duties: '' },
    { fromYear: '', fromMonth: '', toYear: '', toMonth: '', companyDept: '', duties: '' },
  ],
  selfIntro: '',
  appliedField: '',
  desiredSalary: '',
  applyDate: new Date().toISOString().split('T')[0],
};

export const DUMMY_FORM_STATE: ApplicationForm = {
  name: '나미남',
  gender: '남',
  birthYear: '1996',
  birthMonth: '05',
  birthDay: '22',
  address: '강원특별자치도 춘천시 남산면 남이섬길 1',
  phone: '010-1944-0000',
  email: 'welcome@naminara.com',
  photo: 'https://picsum.photos/seed/person/300/400',
  educations: [
    { year: '2020', month: '02', schoolMajor: '나미대학교 관광경영학과', certifications: '바리스타 1급, 관광통역안내사' },
    { year: '2014', month: '02', schoolMajor: '춘천고등학교 졸업', certifications: 'ITQ 한글/엑셀' },
    { year: '', month: '', schoolMajor: '', certifications: '' },
  ],
  careers: [
    { fromYear: '2021', fromMonth: '03', toYear: '2023', toMonth: '12', companyDept: '카페 드 나미브(NamiB) / 매니저', duties: '매장 총괄 관리, 메뉴 기획, 외국인 고객 응대' },
    { fromYear: '2020', fromMonth: '05', toYear: '2021', toMonth: '02', companyDept: '가평 관광안내소 / 서포터즈', duties: '지역 관광 안내 및 통역 지원' },
    { fromYear: '', fromMonth: '', toYear: '', toMonth: '', companyDept: '', duties: '' },
  ],
  selfIntro: `남이섬의 자연과 문화를 사랑하는 지원자 나미남입니다.

지난 3년간 관광 서비스 분야에서 근무하며 다양한 국적의 방문객들에게 최상의 서비스를 제공하기 위해 노력해왔습니다. 특히 카페 매니저로 근무하며 남이섬의 정취를 담은 시즌 메뉴를 기획하여 매출 향상에 기여한 경험이 있습니다.

남이섬의 인재상인 '나눔과 배려'를 실천하며, 방문하는 모든 분들이 '나미나라공화국'에서 잊지 못할 추억을 만들 수 있도록 진심을 다하는 일원이 되고 싶습니다.`,
  appliedField: '바리스타',
  desiredSalary: '3400',
  applyDate: new Date().toISOString().split('T')[0],
};
