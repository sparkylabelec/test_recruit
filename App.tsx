
import React, { useState, useRef, useEffect } from 'react';
import { 
  User, 
  GraduationCap, 
  Briefcase, 
  PenTool, 
  Save,
  LogIn,
  Search,
  LogOut,
  MapPin,
  Plus,
  Trash2,
  X as CloseIcon,
  Check,
  Coins,
  ArrowLeft,
  UserPlus,
  ShieldCheck,
  LayoutDashboard,
  FileText,
  ChevronRight,
  ClipboardCheck,
  Phone,
  Mail,
  Calendar,
  Edit3,
  Settings,
  Clock,
  AlertCircle,
  Play,
  Square
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { ApplicationForm, INITIAL_FORM_STATE, DUMMY_FORM_STATE } from './types';
import SectionHeader from './components/SectionHeader';
import PhotoUpload from './components/PhotoUpload';

type ViewType = 'landing' | 'signup' | 'login' | 'application' | 'admin_dashboard' | 'submission_success';
type UserRole = 'user' | 'admin';

interface RecruitmentSettings {
  startTime: string;
  endTime: string;
  isManuallyStarted: boolean;
}

const App: React.FC = () => {
  const [view, setView] = useState<ViewType>('landing');
  const [form, setForm] = useState<ApplicationForm>(INITIAL_FORM_STATE);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // 채용 관리 설정 (기본 기간을 넓게 설정하여 오류 방지)
  const [recruitmentSettings, setRecruitmentSettings] = useState<RecruitmentSettings>(() => {
    try {
      const saved = localStorage.getItem('recruitment_settings');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to load recruitment settings", e);
    }
    return {
      startTime: '2024-01-01T00:00',
      endTime: '2030-12-31T23:59',
      isManuallyStarted: true
    };
  });

  useEffect(() => {
    localStorage.setItem('recruitment_settings', JSON.stringify(recruitmentSettings));
  }, [recruitmentSettings]);

  // 지원 가능 여부 확인 로직 (상세 디버깅용 로그 포함)
  const isApplicationOpen = () => {
    const now = new Date();
    const start = new Date(recruitmentSettings.startTime);
    const end = new Date(recruitmentSettings.endTime);
    const timeMatch = now >= start && now <= end;
    const isStarted = recruitmentSettings.isManuallyStarted;
    
    console.log('Recruitment Check:', { now, start, end, timeMatch, isStarted });
    return isStarted && timeMatch;
  };

  // 주소 검색 모달 관련 상태
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [tempAddress, setTempAddress] = useState('');
  const addressContainerRef = useRef<HTMLDivElement>(null);

  // 지원분야 데이터 구조
  const fieldCategories = [
    { name: '기술', fields: ['디자인', 'F&B(조리)'] },
    { name: '고객서비스', fields: ['유기시설운영', '하강레저시설운영', '바리스타', '판매서비스', 'F&B(서비스)'] },
    { name: '호텔', fields: ['접객서비스', '객실서비스'] },
    { name: '선박승무', fields: ['선박운항및기관담당', '고객안내및승무서비스'] },
  ];

  const [currentUser, setCurrentUser] = useState<{ name: string; role: UserRole } | null>(null);
  const [loginFields, setLoginFields] = useState({ email: '', password: '' });
  const [signUpForm, setSignUpForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    adminCode: ''
  });

  const updateForm = (updates: Partial<ApplicationForm>) => {
    setForm(prev => ({ ...prev, ...updates }));
  };

  const fillDummyData = () => {
    setForm(DUMMY_FORM_STATE);
    setMessage({ type: 'success', text: '예시 데이터가 성공적으로 입력되었습니다.' });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleEducationChange = (index: number, field: string, value: string) => {
    const newEds = [...form.educations];
    newEds[index] = { ...newEds[index], [field]: value };
    updateForm({ educations: newEds });
  };

  const removeEducationRow = (index: number) => {
    if (form.educations.length <= 1) return;
    const newEds = form.educations.filter((_, i) => i !== index);
    updateForm({ educations: newEds });
  };

  useEffect(() => {
    if (showAddressModal && addressContainerRef.current) {
      // @ts-ignore
      const daum = window.daum;
      if (daum && daum.Postcode) {
        new daum.Postcode({
          oncomplete: (data: any) => {
            let addr = data.userSelectedType === 'R' ? data.roadAddress : data.jibunAddress;
            let extraAddr = '';
            if (data.userSelectedType === 'R') {
              if (data.bname !== '' && /[동|로|가]$/g.test(data.bname)) extraAddr += data.bname;
              if (data.buildingName !== '' && data.apartment === 'Y') extraAddr += (extraAddr !== '' ? ', ' + data.buildingName : data.buildingName);
              if (extraAddr !== '') extraAddr = ' (' + extraAddr + ')';
            }
            const fullAddr = addr + extraAddr;
            setTempAddress(fullAddr);
          },
          width: '100%',
          height: '100%'
        }).embed(addressContainerRef.current);
      }
    }
  }, [showAddressModal]);

  const handleAddressSearch = () => {
    setTempAddress('');
    setShowAddressModal(true);
  };

  const applyAddress = () => {
    if (!tempAddress) {
      alert('주소를 먼저 선택하거나 입력해주세요.');
      return;
    }
    updateForm({ address: tempAddress });
    setShowAddressModal(false);
    setMessage({ type: 'success', text: '주소가 성공적으로 입력되었습니다.' });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleExportExcel = (targetForm: any = form) => {
    try {
      const headers = ["성명", "성별", "생년월일", "주소", "연락처", "이메일", "지원분야", "희망연봉(만원)", "학력 사항", "경력 사항", "자기소개", "작성일자"];
      const educationString = targetForm.educations?.map((ed: any) => ed.schoolMajor ? `[${ed.year}.${ed.month}] ${ed.schoolMajor} (${ed.certifications})` : "").filter(Boolean).join(' | ');
      const careerString = targetForm.careers?.map((c: any) => c.companyDept ? `[${c.fromYear}.${c.fromMonth}~${c.toYear}.${c.toMonth}] ${c.companyDept} (${c.duties})` : "").filter(Boolean).join(' | ');
      
      const dataRow = [
        targetForm.name, 
        targetForm.gender, 
        `${targetForm.birthYear}-${targetForm.birthMonth}-${targetForm.birthDay}`, 
        targetForm.address, 
        targetForm.phone, 
        targetForm.email, 
        targetForm.appliedField, 
        targetForm.desiredSalary, 
        educationString, 
        careerString, 
        targetForm.selfIntro, 
        targetForm.applyDate
      ];

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet([headers, dataRow]);
      ws['!cols'] = headers.map(() => ({ wch: 25 }));
      XLSX.utils.book_append_sheet(wb, ws, "지원데이터");
      XLSX.writeFile(wb, `입사지원서_${targetForm.name || '지원자'}_${targetForm.applyDate}.xlsx`);
      setMessage({ type: 'success', text: '엑셀 파일이 성공적으로 추출되었습니다.' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: '엑셀 추출 중 오류가 발생했습니다.' });
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginFields.email === 'admin@admin.com' && loginFields.password === '123456') {
      handleTestLogin('admin');
    } else if (loginFields.email === 'ccc@ccc.com' && loginFields.password === 'doo3lie') {
      handleTestLogin('user');
    } else {
      setCurrentUser({ name: '데모 사용자', role: 'user' });
      setView('application');
    }
  };

  const handleTestLogin = (type: 'user' | 'admin') => {
    if (type === 'user') {
      setCurrentUser({ name: '테스트 유저', role: 'user' });
      if (isApplicationOpen()) {
        setView('application');
        setMessage({ type: 'success', text: '일반 테스트 계정으로 로그인되었습니다.' });
      } else {
        setView('landing');
        alert('현재는 지원 기간이 아니거나 접수가 중지된 상태입니다.');
      }
    } else {
      setCurrentUser({ name: '관리자', role: 'admin' });
      setView('admin_dashboard');
      setMessage({ type: 'success', text: '관리자 테스트 계정으로 로그인되었습니다.' });
    }
    setTimeout(() => setMessage(null), 3000);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('landing');
    setLoginFields({ email: '', password: '' });
  };

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Attempting Submission...', { form, isOpen: isApplicationOpen() });
    
    // 1. 접수 기간/상태 확인
    if (!isApplicationOpen() && currentUser?.role !== 'admin') {
      alert('죄송합니다. 현재 지원 접수 시간이 종료되었거나 중단되었습니다.');
      setView('landing');
      return;
    }

    // 2. 필수값 자바스크립트 유효성 검사 (HTML5 required 보완)
    if (!form.name.trim()) {
      alert('성명을 입력해주세요.');
      return;
    }
    if (!form.appliedField) {
      alert('지원분야를 선택해주세요.');
      return;
    }
    if (!form.selfIntro.trim()) {
      alert('자기소개를 입력해주세요.');
      return;
    }

    // 3. 제출 처리
    setMessage({ type: 'success', text: '지원이 성공적으로 저장되었습니다! 마이페이지로 이동합니다.' });
    setTimeout(() => {
      setMessage(null);
      setView('submission_success');
    }, 1500);
  };

  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-emerald-50 flex flex-col items-center justify-center p-6 bg-[url('https://picsum.photos/seed/forest/1920/1080?blur=5')] bg-cover">
        <div className="absolute inset-0 bg-emerald-900/40 backdrop-blur-[2px]"></div>
        <div className="relative z-10 max-w-2xl w-full bg-white/90 backdrop-blur-md p-12 rounded-3xl shadow-2xl text-center border border-white/20">
          <div className="flex justify-center mb-8">
            <img src="https://picsum.photos/seed/nami/200/200" alt="Nami" className="w-24 h-24 rounded-full border-4 border-emerald-500 shadow-lg" />
          </div>
          <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">나미나라공화국 채용 시스템</h1>
          <p className="text-lg text-gray-700 mb-6 font-medium">상상이 현실이 되는 섬, 남이섬에서 여러분의 꿈을 펼치세요.</p>
          
          <div className="mb-12 inline-flex items-center gap-2 px-4 py-2 bg-white/80 rounded-full border border-emerald-200 shadow-sm">
            <div className={`w-3 h-3 rounded-full ${isApplicationOpen() ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span className="text-sm font-bold text-gray-800">
              {isApplicationOpen() ? '현재 지원 접수 중' : '현재 지원 접수 마감'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button 
              onClick={() => {
                if (isApplicationOpen()) setView('signup');
                else alert('현재는 지원 기간이 아닙니다.');
              }} 
              className={`group flex flex-col items-center justify-center gap-4 p-8 rounded-2xl transition-all shadow-lg ${isApplicationOpen() ? 'bg-emerald-600 hover:bg-emerald-700 text-white hover:scale-[1.02]' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
            >
              <UserPlus size={40} />
              <span className="text-xl font-bold tracking-tight">회원가입 시작하기</span>
            </button>
            <button 
              onClick={() => setView('login')} 
              className="group flex flex-col items-center justify-center gap-4 p-8 bg-white hover:bg-emerald-50 text-emerald-700 border-2 border-emerald-600 rounded-2xl transition-all shadow-lg hover:scale-[1.02]"
            >
              <LogIn size={40} />
              <span className="text-xl font-bold tracking-tight">기존 계정 로그인</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'signup' || view === 'login') {
    const isLogin = view === 'login';
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl border border-gray-100">
          <div>
            <button onClick={() => setView('landing')} className="flex items-center gap-1 text-emerald-600 hover:text-emerald-700 transition-colors mb-6 font-medium text-sm">
              <ArrowLeft size={16} /> 처음으로 돌아가기
            </button>
            <h2 className="text-center text-3xl font-extrabold text-gray-900 tracking-tight">{isLogin ? '로그인' : '회원가입'}</h2>
          </div>
          <form className="space-y-4" onSubmit={isLogin ? handleLoginSubmit : (e) => e.preventDefault()}>
            <div className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">성명</label>
                  <input type="text" required className="block w-full px-3 py-2.5 border border-gray-300 rounded-xl outline-none" value={signUpForm.name} onChange={e => setSignUpForm({...signUpForm, name: e.target.value})} />
                </div>
              )}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">이메일 주소</label>
                <input 
                  type="email" 
                  required 
                  className="block w-full px-3 py-2.5 border border-gray-300 rounded-xl outline-none" 
                  value={isLogin ? loginFields.email : signUpForm.email} 
                  onChange={e => isLogin ? setLoginFields({...loginFields, email: e.target.value}) : setSignUpForm({...signUpForm, email: e.target.value})} 
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">비밀번호</label>
                <input 
                  type="password" 
                  required 
                  className="block w-full px-3 py-2.5 border border-gray-300 rounded-xl outline-none" 
                  value={isLogin ? loginFields.password : signUpForm.password} 
                  onChange={e => isLogin ? setLoginFields({...loginFields, password: e.target.value}) : setSignUpForm({...signUpForm, password: e.target.value})} 
                />
              </div>
            </div>
            <button type="submit" className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg mt-6">{isLogin ? '로그인' : '가입하기'}</button>
          </form>

          {isLogin && (
            <div className="mt-8 pt-6 border-t border-gray-100">
              <p className="text-center text-xs font-black text-gray-400 mb-4 uppercase tracking-[0.2em]">테스트 계정 로그인</p>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  type="button"
                  onClick={() => handleTestLogin('user')}
                  className="flex flex-col items-center p-3 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 rounded-xl transition-all group"
                >
                  <span className="text-xs font-black text-emerald-700 mb-1">일반회원</span>
                  <span className="text-[10px] text-gray-500 font-medium">ccc@ccc.com</span>
                </button>
                <button 
                  type="button"
                  onClick={() => handleTestLogin('admin')}
                  className="flex flex-col items-center p-3 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-xl transition-all group"
                >
                  <span className="text-xs font-black text-blue-700 mb-1">관리자</span>
                  <span className="text-[10px] text-gray-500 font-medium">admin@admin.com</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 제출 성공 / 마이페이지 개인정보 확인 뷰
  if (view === 'submission_success') {
    return (
      <div className="min-h-screen bg-slate-100 py-12 px-4 flex justify-center items-start">
        <div className="max-w-4xl w-full">
          <header className="bg-white p-6 mb-8 rounded-3xl shadow-sm border border-gray-200 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-600 rounded-2xl text-white shadow-lg shadow-emerald-100"><ClipboardCheck size={28} /></div>
              <div>
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none mb-1">My Application</p>
                <h2 className="text-xl font-black text-gray-900 leading-none">지원 완료 정보 확인</h2>
              </div>
            </div>
            <button onClick={handleLogout} className="p-3 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all"><LogOut size={24} /></button>
          </header>

          <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 overflow-hidden border border-white">
            <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 p-10 text-white relative overflow-hidden">
               <div className="relative z-10">
                 <h3 className="text-3xl font-black mb-2">지원이 정상적으로 접수되었습니다!</h3>
                 <p className="text-emerald-50 font-medium opacity-90">나미나라공화국과 함께해주셔서 감사합니다. 서류 검토 후 연락드리겠습니다.</p>
               </div>
               <ClipboardCheck size={180} className="absolute -right-10 -bottom-10 text-white/10 rotate-12" />
            </div>

            <div className="p-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="flex flex-col items-center">
                  <div className="w-full aspect-[3/4] rounded-3xl overflow-hidden border-4 border-slate-50 shadow-xl mb-6 bg-slate-100">
                    {form.photo ? (
                      <img src={form.photo} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><User size={64} className="text-slate-300" /></div>
                    )}
                  </div>
                  <div className="text-center">
                    <h4 className="text-2xl font-black text-gray-900 mb-1">{form.name}</h4>
                    <span className="px-4 py-1.5 bg-emerald-50 text-emerald-700 rounded-full font-black text-xs uppercase">{form.appliedField || '미지정'} 지원자</span>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-4 hover:shadow-md transition-shadow">
                      <div className="p-3 bg-white rounded-xl text-emerald-600 shadow-sm"><Phone size={20} /></div>
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-1">연락처</p>
                        <p className="font-bold text-gray-800">{form.phone || '미기재'}</p>
                      </div>
                    </div>
                    <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-4 hover:shadow-md transition-shadow">
                      <div className="p-3 bg-white rounded-xl text-emerald-600 shadow-sm"><Mail size={20} /></div>
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-1">이메일</p>
                        <p className="font-bold text-gray-800 break-all">{form.email || '미기재'}</p>
                      </div>
                    </div>
                    <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-4 hover:shadow-md transition-shadow">
                      <div className="p-3 bg-white rounded-xl text-emerald-600 shadow-sm"><MapPin size={20} /></div>
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-1">주소</p>
                        <p className="font-bold text-gray-800 text-sm">{form.address || '미기재'}</p>
                      </div>
                    </div>
                    <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-4 hover:shadow-md transition-shadow">
                      <div className="p-3 bg-white rounded-xl text-emerald-600 shadow-sm"><Coins size={20} /></div>
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-1">희망연봉</p>
                        <p className="font-bold text-gray-800">{Number(form.desiredSalary).toLocaleString()} 만원</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-4 pt-4">
                    <button 
                      onClick={() => setView('application')} 
                      className="flex-1 py-4 bg-white text-emerald-700 border-2 border-emerald-600 rounded-2xl font-black text-lg hover:bg-emerald-50 transition-all flex items-center justify-center gap-2"
                    >
                      <Edit3 size={20} /> 지원서 수정하기
                    </button>
                    <button onClick={handleLogout} className="px-8 py-4 bg-slate-800 text-white rounded-2xl font-black text-lg hover:bg-slate-900 transition-all">완료 후 로그아웃</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 관리자 대시보드 뷰
  if (view === 'admin_dashboard') {
    return (
      <div className="min-h-screen bg-slate-100 py-8 px-4 md:px-8">
        <div className="max-w-6xl mx-auto">
          <header className="bg-white p-6 mb-6 rounded-2xl shadow-sm border border-gray-200 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-xl text-white"><ShieldCheck size={24} /></div>
              <div>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">Admin Control</p>
                <h2 className="text-lg font-black text-gray-900">남이섬 채용 관리 시스템</h2>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm font-bold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg">{currentUser?.name} 관리자님</span>
              <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-600 rounded-xl transition-colors"><LogOut size={20} /></button>
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-xl flex flex-col gap-6">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><Settings size={28} /></div>
                <h3 className="text-xl font-black text-gray-900">채용 프로세스 제어</h3>
              </div>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-1"><Clock size={12} /> 시작 시간</label>
                    <input 
                      type="datetime-local" 
                      value={recruitmentSettings.startTime}
                      onChange={(e) => setRecruitmentSettings({...recruitmentSettings, startTime: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-gray-700"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-1"><Clock size={12} /> 종료 시간</label>
                    <input 
                      type="datetime-local" 
                      value={recruitmentSettings.endTime}
                      onChange={(e) => setRecruitmentSettings({...recruitmentSettings, endTime: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-gray-700"
                    />
                  </div>
                </div>

                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-4 rounded-2xl ${recruitmentSettings.isManuallyStarted ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      {recruitmentSettings.isManuallyStarted ? <Play size={24} /> : <Square size={24} />}
                    </div>
                    <div>
                      <p className="font-black text-gray-900">수동 상태 제어</p>
                      <p className="text-sm text-gray-500 font-medium">
                        {recruitmentSettings.isManuallyStarted ? '현재 시스템이 시작 상태입니다.' : '현재 시스템이 정지 상태입니다.'}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setRecruitmentSettings({...recruitmentSettings, isManuallyStarted: !recruitmentSettings.isManuallyStarted})}
                    className={`px-8 py-3 rounded-xl font-black transition-all shadow-lg ${recruitmentSettings.isManuallyStarted ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-600 hover:bg-green-700 text-white'}`}
                  >
                    {recruitmentSettings.isManuallyStarted ? '정지' : '시작'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 md:px-8 font-['Noto_Sans_KR']">
      <div className="max-w-5xl mx-auto">
        <header className="bg-white p-6 mb-6 rounded-2xl shadow-sm border border-gray-200 flex justify-between items-center no-print">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600 rounded-xl text-white"><MapPin size={24} /></div>
            <div>
              <p className="text-xs font-bold text-emerald-600 uppercase">Naminara Portal</p>
              <h2 className="text-lg font-black text-gray-900">입사지원 시스템</h2>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-bold text-gray-500">{currentUser?.name}님</span>
            <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-600 rounded-xl transition-colors"><LogOut size={20} /></button>
          </div>
        </header>

        <div className="bg-white p-8 rounded-2xl border-t-8 border-emerald-600 shadow-xl">
          <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-6">
            <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tight">입 사 지 원 서</h1>
            <div className="flex gap-2 no-print">
              <button type="button" onClick={fillDummyData} className="px-4 py-2 bg-orange-50 text-orange-700 rounded-xl border border-orange-200 font-bold text-sm hover:bg-orange-100 transition-colors">예시 입력</button>
              <button type="button" onClick={() => handleExportExcel()} className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl border border-blue-200 font-bold text-sm hover:bg-blue-100 transition-colors">Excel 추출</button>
              <button type="button" onClick={() => window.print()} className="px-4 py-2 bg-gray-50 text-gray-700 rounded-xl border border-gray-200 font-bold text-sm hover:bg-gray-100 transition-colors">인쇄</button>
            </div>
          </div>

          <form onSubmit={handleSubmitApplication}>
            <SectionHeader title="인적사항" icon={<User size={20} />} />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <PhotoUpload photo={form.photo} onPhotoChange={(p) => updateForm({ photo: p })} />
              <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-500 uppercase">성명</label>
                  <input type="text" value={form.name} onChange={e => updateForm({ name: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 font-bold" required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-500 uppercase">성별</label>
                  <div className="flex gap-6 pt-2.5 font-bold text-gray-700">
                    <label className="flex items-center gap-2 cursor-pointer"><input type="radio" checked={form.gender === '남'} onChange={() => updateForm({ gender: '남' })} className="w-4 h-4 accent-emerald-600" /> 남</label>
                    <label className="flex items-center gap-2 cursor-pointer"><input type="radio" checked={form.gender === '여'} onChange={() => updateForm({ gender: '여' })} className="w-4 h-4 accent-emerald-600" /> 여</label>
                  </div>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-black text-gray-500 uppercase">주소</label>
                  <div className="relative group">
                    <input type="text" value={form.address} readOnly onClick={handleAddressSearch} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl outline-none bg-gray-50/50 cursor-pointer focus:ring-2 focus:ring-emerald-500 font-medium" placeholder="자동 도로명 주소 검색 (클릭)" />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 no-print flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100 hover:bg-emerald-100 cursor-pointer" onClick={handleAddressSearch}>
                      <Search size={14} className="text-emerald-700" />
                      <span className="text-[10px] font-black text-emerald-700 uppercase">Search</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-500 uppercase">연락처</label>
                  <input type="tel" value={form.phone} onChange={e => updateForm({ phone: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl outline-none font-medium" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-500 uppercase">이메일</label>
                  <input type="email" value={form.email} onChange={e => updateForm({ email: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl outline-none font-medium" />
                </div>
              </div>
            </div>

            <SectionHeader title="학력 및 자격사항" icon={<GraduationCap size={20} />} />
            <div className="overflow-x-auto rounded-2xl border border-gray-200 mb-6 bg-gray-50/30">
              <table className="w-full border-collapse text-sm">
                <thead className="bg-gray-100/50 border-b border-gray-200">
                  <tr><th className="px-6 py-4 text-left font-black text-gray-500 uppercase tracking-tighter">졸업년도</th><th className="px-6 py-4 text-left font-black text-gray-500 uppercase tracking-tighter">학교/전공</th><th className="px-6 py-4 text-left font-black text-gray-500 uppercase tracking-tighter">자격/면허</th><th className="px-6 py-4 text-center font-black text-gray-500 no-print">삭제</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {form.educations.map((ed, idx) => (
                    <tr key={idx} className="bg-white">
                      <td className="p-4"><div className="flex items-center gap-1"><input type="text" value={ed.year} onChange={e => handleEducationChange(idx, 'year', e.target.value)} className="w-14 border-b outline-none font-bold" />년 <input type="text" value={ed.month} onChange={e => handleEducationChange(idx, 'month', e.target.value)} className="w-8 border-b outline-none font-bold" />월</div></td>
                      <td className="p-4"><input type="text" value={ed.schoolMajor} onChange={e => handleEducationChange(idx, 'schoolMajor', e.target.value)} className="w-full outline-none font-bold" /></td>
                      <td className="p-4"><input type="text" value={ed.certifications} onChange={e => handleEducationChange(idx, 'certifications', e.target.value)} className="w-full outline-none" /></td>
                      <td className="p-4 text-center no-print"><button type="button" onClick={() => removeEducationRow(idx)} className="text-gray-300 hover:text-red-500 transition-colors"><Trash2 size={18} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <SectionHeader title="자기소개" icon={<PenTool size={20} />} />
            <div className="bg-emerald-50/30 p-6 rounded-2xl border border-emerald-100">
              <textarea value={form.selfIntro} onChange={e => updateForm({ selfIntro: e.target.value })} className="w-full h-80 p-6 bg-white border border-gray-200 rounded-xl resize-none leading-relaxed outline-none focus:ring-2 focus:ring-emerald-500 font-medium" />
              <div className="flex justify-end mt-2 no-print">
                <span className="bg-emerald-100 px-3 py-1 rounded-lg text-xs font-black text-emerald-700 shadow-sm border border-emerald-200 uppercase">{form.selfIntro.length}자</span>
              </div>
              
              <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-3 border-2 border-blue-400 rounded-lg overflow-hidden bg-white shadow-md">
                  <table className="w-full border-collapse">
                    <tbody className="divide-y divide-gray-200">
                      {fieldCategories.map((category, catIdx) => (
                        <tr key={catIdx}>
                          <td className="w-32 bg-gray-50 p-4 border-r border-gray-200 text-center flex flex-col items-center justify-center h-full">
                            {catIdx === 0 && <span className="text-[10px] font-black text-gray-400 mb-1 leading-none uppercase tracking-tighter">지원분야</span>}
                            <span className="font-bold text-gray-700 text-sm whitespace-nowrap">{category.name}</span>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-wrap gap-x-6 gap-y-3">
                              {category.fields.map((field) => (
                                <label key={field} className="flex items-center gap-2 cursor-pointer group">
                                  <input 
                                    type="radio" 
                                    name="appliedField" 
                                    checked={form.appliedField === field}
                                    onChange={() => updateForm({ appliedField: field })}
                                    className="w-4 h-4 text-emerald-600 border-gray-300 focus:ring-emerald-500 cursor-pointer"
                                  />
                                  <span className="text-sm font-medium text-gray-600 group-hover:text-emerald-700 transition-colors">{field}</span>
                                </label>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="md:col-span-1 border border-gray-200 rounded-lg bg-white p-5 flex flex-col justify-center gap-3 shadow-sm">
                   <div className="flex items-center gap-2 text-emerald-700 mb-1">
                     <Coins size={18} />
                     <label className="text-xs font-black uppercase tracking-tight">희망연봉(만원)</label>
                   </div>
                   <div className="relative">
                     <input 
                       type="number" 
                       value={form.desiredSalary}
                       onChange={e => updateForm({ desiredSalary: e.target.value })}
                       className="w-full px-4 py-4 border-2 border-gray-100 rounded-2xl outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50/50 font-black text-xl pr-14 text-right transition-all bg-slate-50/30"
                       placeholder="0"
                     />
                     <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-gray-400 select-none">만원</span>
                   </div>
                </div>
              </div>
            </div>

            <div className="mt-16 flex justify-center no-print pb-10">
              <button 
                type="submit" 
                className="flex items-center gap-3 px-16 py-5 bg-[#059669] text-white text-2xl font-black rounded-2xl shadow-2xl hover:bg-[#047857] hover:scale-[1.02] transition-all focus:outline-none focus:ring-4 focus:ring-emerald-200"
              >
                <Save size={28} /> 최종 지원하기
              </button>
            </div>
          </form>
        </div>
      </div>

      {showAddressModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl h-[700px] flex flex-col overflow-hidden shadow-2xl border border-emerald-100">
            <div className="bg-emerald-600 p-5 text-white flex justify-between items-center">
              <div className="flex items-center gap-3 font-black text-lg"><MapPin size={24} /> <span>도로명 주소 검색</span></div>
              <button onClick={() => setShowAddressModal(false)} className="hover:rotate-90 transition-transform"><CloseIcon size={28} /></button>
            </div>
            <div className="p-4 bg-emerald-50 border-b border-emerald-100 flex flex-col gap-2">
              <div className="flex gap-2">
                <input type="text" value={tempAddress} onChange={(e) => setTempAddress(e.target.value)} placeholder="주소를 선택하거나 직접 입력하세요." className="flex-1 px-4 py-3 border-2 border-emerald-200 rounded-xl outline-none focus:border-emerald-500 font-bold text-gray-700 bg-white" />
                <button onClick={applyAddress} className="px-6 py-3 bg-emerald-600 text-white font-black rounded-xl hover:bg-emerald-700 flex items-center gap-2 shadow-md"><Check size={20} /> 입력</button>
              </div>
            </div>
            <div ref={addressContainerRef} className="flex-1 w-full bg-white overflow-y-auto"></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
