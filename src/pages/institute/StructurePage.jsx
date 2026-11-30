import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Minus, ChevronRight } from 'lucide-react';
import { toUzbekLatin } from '../../api/menuStorage';

const STRUCTURE_DATA = {
  title: {
    uz: "Urganch davlat pedagogika instituti tashkiliy tuzilmasi",
    ru: "Организационная структура Ургенчского государственного педагогического института",
    en: "Organizational Structure of Urgench State Pedagogical Institute",
  },
  councils: {
    left: {
      uz: "Institut kengashi",
      ru: "Совет института",
      en: "Institute Council",
    },
    rector: {
      uz: "Rektor",
      ru: "Ректор",
      en: "Rector",
    },
    right: {
      uz: "Jamoatchilik kengashi",
      ru: "Общественный совет",
      en: "Public Council",
    },
  },
  prorectors: [
    {
      id: 'youth',
      title: {
        uz: "Yoshlar masalalari va ma'naviy-ma'rifiy ishlar bo'yicha birinchi prorektor",
        ru: "Первый проректор по делам молодежи и духовно-просветительской работе",
        en: "First Vice-Rector for Youth Affairs and Spiritual-Educational Work",
      },
      children: [
        {
          id: 'youth-dept',
          title: {
            uz: "Yoshlar bilan ishlash, ma'naviyat va ma'rifat bo'limi",
            ru: "Отдел по работе с молодежью, духовности и просветительству",
            en: "Department of Youth Affairs, Spirituality and Enlightenment",
          },
        },
        {
          id: 'dormitory',
          href: '/dormitory',
          title: {
            uz: "Talabalar turar joyi",
            ru: "Студенческое общежитие",
            en: "Student Dormitory",
          },
        },
      ],
    },
    {
      id: 'academic',
      title: {
        uz: "O'quv ishlari bo'yicha prorektor",
        ru: "Проректор по учебной работе",
        en: "Vice-Rector for Academic Affairs",
      },
      children: [
        {
          id: 'academic-method',
          title: {
            uz: "O'quv-uslubiy boshqarmasi",
            ru: "Учебно-методическое управление",
            en: "Academic and Methodological Department",
          },
        },
        {
          id: 'digital-tech',
          title: {
            uz: "Raqamli ta'lim texnologiyalari markazi",
            ru: "Центр цифровых образовательных технологий",
            en: "Center for Digital Educational Technologies",
          },
        },
        {
          id: 'irc',
          title: {
            uz: "Axborot-resurs markazi",
            ru: "Информационно-ресурсный центр",
            en: "Information Resource Center",
          },
        },
        {
          id: 'mtt-center',
          dashed: true,
          title: {
            uz: "MTT pedagog kadrlarini qayta tayyorlash va ularning malakasini oshirish tarmoq markazi",
            ru: "Отраслевой центр переподготовки и повышения квалификации педагогических кадров ДОО",
            en: "Sectoral Center for Retraining and Professional Development of Preschool Teachers",
          },
        },
        {
          id: 'lyceum',
          dashed: true,
          title: {
            uz: "Akademik litsey",
            ru: "Академический лицей",
            en: "Academic Lyceum",
          },
        },
      ],
    },
    {
      id: 'science',
      title: {
        uz: "Ilmiy ishlar va innovatsiyalar bo'yicha prorektor",
        ru: "Проректор по научной работе и инновациям",
        en: "Vice-Rector for Research and Innovations",
      },
      children: [
        {
          id: 'research-dept',
          title: {
            uz: "Ilmiy tadqiqotlar, innovatsiyalar va ilmiy-pedagogik kadrlar tayyorlash bo'limi",
            ru: "Отдел научных исследований, инноваций и подготовки научно-педагогических кадров",
            en: "Department of Scientific Research, Innovations and Training of Research Staff",
          },
        },
        {
          id: 'international-dept',
          title: {
            uz: "Xalqaro hamkorlik bo'limi",
            ru: "Отдел международного сотрудничества",
            en: "International Cooperation Department",
          },
        },
        {
          id: 'gifted-students',
          title: {
            uz: "Iqtidorli talabalarning ilmiy-tadqiqot faoliyatini tashkil etish bo'limi",
            ru: "Отдел организации научно-исследовательской деятельности одаренных студентов",
            en: "Department for Organizing Research Activities of Gifted Students",
          },
        },
        {
          id: 'commercialization',
          dashed: true,
          title: {
            uz: "Ilmiy innovatsion ishlanmalarni tijoratlashtirish bo'limi",
            ru: "Отдел коммерциализации научно-инновационных разработок",
            en: "Department of Commercialization of Scientific and Innovative Developments",
          },
        },
      ],
    },
    {
      id: 'finance',
      title: {
        uz: "Moliya-iqtisod ishlari bo'yicha prorektor",
        ru: "Проректор по финансово-экономическим вопросам",
        en: "Vice-Rector for Financial and Economic Affairs",
      },
      children: [
        {
          id: 'accounting',
          title: {
            uz: "Buxgalteriya",
            ru: "Бухгалтерия",
            en: "Accounting Department",
          },
        },
        {
          id: 'planning-finance',
          title: {
            uz: "Reja-moliya bo'limi",
            ru: "Планово-финансовый отдел",
            en: "Planning and Finance Department",
          },
        },
        {
          id: 'technical-ops',
          title: {
            uz: "Texnik foydalanish va xo'jalik bo'limi",
            ru: "Отдел технической эксплуатации и хозяйства",
            en: "Technical Operation and Maintenance Department",
          },
        },
        {
          id: 'chief-engineer',
          title: {
            uz: "Bosh muhandis",
            ru: "Главный инженер",
            en: "Chief Engineer",
          },
        },
        {
          id: 'civil-safety',
          title: {
            uz: "Fuqaro va mehnat muhofazasi bo'limi",
            ru: "Отдел гражданской защиты и охраны труда",
            en: "Civil Protection and Labor Safety Department",
          },
        },
        {
          id: 'tech-aids',
          title: {
            uz: "O'qitishning texnik vositalari bo'limi",
            ru: "Отдел технических средств обучения",
            en: "Department of Technical Teaching Aids",
          },
        },
      ],
    },
  ],
  rectorDirectRows: [
    [
      {
        id: 'registrar',
        title: {
          uz: "Registrator ofisi",
          ru: "Офис регистратора",
          en: "Registrar's Office",
        },
      },
      {
        id: 'chief-auditor',
        title: {
          uz: "Bosh auditor",
          ru: "Главный аудитор",
          en: "Chief Auditor",
        },
      },
      {
        id: 'legal-counsel',
        title: {
          uz: "Yuriskonsult",
          ru: "Юрисконсульт",
          en: "Legal Counsel",
        },
      },
      {
        id: 'rector-assistant',
        title: {
          uz: "Rektor yordamchisi",
          ru: "Помощник ректора",
          en: "Assistant to the Rector",
        },
      },
      {
        id: 'press-secretary',
        title: {
          uz: "Matbuot kotibi",
          ru: "Пресс-секретарь",
          en: "Press Secretary",
        },
      },
    ],
    [
      {
        id: 'council-secretary',
        title: {
          uz: "Oliy ta'lim muassasi kengash kotibi",
          ru: "Секретарь совета высшего учебного заведения",
          en: "Secretary of the Institute Council",
        },
      },
      {
        id: 'rector-advisor',
        title: {
          uz: "Talabalar orasida ijtimoiy-ma'naviy muhit barqarorligini ta'minlashga mas'ul bo'lgan rektor maslahatchisi",
          ru: "Советник ректора, ответственный за обеспечение стабильности социально-духовной среды среди студентов",
          en: "Advisor to the Rector for Ensuring Stability of the Socio-Spiritual Environment Among Students",
        },
      },
      {
        id: 'compliance',
        href: '/anti-corruption',
        title: {
          uz: 'Korrupsiyaga qarshi kurashish "komplayens-nazorat" tizimini boshqarish bo\'limi',
          ru: 'Отдел управления системой «комплаенс-контроль» по противодействию коррупции',
          en: 'Department for Managing the Anti-Corruption Compliance Control System',
        },
      },
      {
        id: 'quality-assurance',
        title: {
          uz: "Ta'lim sifatini ta'minlash bo'limi",
          ru: "Отдел обеспечения качества образования",
          en: "Education Quality Assurance Department",
        },
      },
      {
        id: 'appeals-monitoring',
        title: {
          uz: "Jismoniy va yuridik shaxslarning murojaatlari bilan ishlash, nazorat va monitoring bo'limi",
          ru: "Отдел по работе с обращениями физических и юридических лиц, контроля и мониторинга",
          en: "Department of Appeals, Control and Monitoring",
        },
      },
    ],
    [
      {
        id: 'hr',
        title: {
          uz: "Xodimlar bo'limi",
          ru: "Отдел кадров",
          en: "Human Resources Department",
        },
      },
      {
        id: 'chancellery',
        title: {
          uz: "Devonxona va arxiv",
          ru: "Канцелярия и архив",
          en: "Chancellery and Archive",
        },
      },
      {
        id: 'first-dept',
        title: {
          uz: "Birinchi bo'lim",
          ru: "Первый отдел",
          en: "First Department",
        },
      },
      {
        id: 'second-dept',
        title: {
          uz: "Ikkinchi bo'lim",
          ru: "Второй отдел",
          en: "Second Department",
        },
      },
    ],
  ],
  facultiesHeading: {
    uz: "Pedagogika oliy maktabi va fakultetlar",
    ru: "Высшая школа педагогики и факультеты",
    en: "Higher School of Pedagogy and Faculties",
  },
  departmentsLabel: {
    uz: "Kafedralar",
    ru: "Кафедры",
    en: "Departments",
  },
  faculties: [
    {
      id: 'exact-sciences-school',
      title: {
        uz: "Aniq fanlar pedagogika oliy maktabi",
        ru: "Высшая школа педагогики точных наук",
        en: "Higher School of Pedagogy of Exact Sciences",
      },
    },
    {
      id: 'primary-education',
      title: {
        uz: "Boshlang'ich ta'lim fakulteti",
        ru: "Факультет начального образования",
        en: "Faculty of Primary Education",
      },
    },
    {
      id: 'social-applied',
      title: {
        uz: "Ijtimoiy va amaliy fanlar fakulteti",
        ru: "Факультет социальных и прикладных наук",
        en: "Faculty of Social and Applied Sciences",
      },
    },
    {
      id: 'pedagogy',
      title: {
        uz: "Pedagogika fakulteti",
        ru: "Факультет педагогики",
        en: "Faculty of Pedagogy",
      },
    },
    {
      id: 'philology',
      title: {
        uz: "Filologiya fakulteti",
        ru: "Факультет филологии",
        en: "Faculty of Philology",
      },
    },
  ],
};

function getText(obj, lang) {
  if (!obj) return '';
  const l = String(lang || 'uz').split('-')[0].toLowerCase();
  if (l === 'ru' && obj.ru) return obj.ru;
  if (l === 'en' && obj.en) return obj.en;
  return toUzbekLatin(obj.uz || '');
}

const LINE_COLOR = 'bg-[#bcc9dc]';

export default function StructurePage() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language || 'uz').split('-')[0].toLowerCase();
  const [expandedId, setExpandedId] = useState('finance');
  const [renderedId, setRenderedId] = useState('finance');

  const isExpanded = expandedId !== null;
  const displayId = expandedId ?? renderedId;
  const activeIdx = STRUCTURE_DATA.prorectors.findIndex((p) => p.id === displayId);
  const activeProrector = activeIdx >= 0 ? STRUCTURE_DATA.prorectors[activeIdx] : null;

  const toggleProrector = (id) => {
    setExpandedId((prev) => {
      if (prev === id) return null;
      setRenderedId(id);
      return id;
    });
  };

  // Compute exact percentage positions for the expanded prorector sub-branch (4 prorector columns)
  let branchGeometry = null;
  if (activeProrector) {
    const count = activeProrector.children.length;
    const parentX = activeIdx * 25 + 12.5;
    const slotW = count <= 4 ? 25 : 100 / count;
    const totalW = slotW * count;
    // Align smaller groups under their parent prorector while staying within [0, 100]
    let startOffset = 0;
    if (totalW < 100) {
      const idealStart = parentX - totalW / 2;
      startOffset = Math.max(0, Math.min(100 - totalW, idealStart));
    }
    const firstX = startOffset + slotW / 2;
    const lastX = startOffset + totalW - slotW / 2;
    const bridgeLeft = Math.min(parentX, firstX);
    const bridgeRight = Math.max(parentX, lastX);
    const bridgeWidth = bridgeRight - bridgeLeft;
    const bridgeOriginPct = bridgeWidth > 0 ? ((parentX - bridgeLeft) / bridgeWidth) * 100 : 50;

    branchGeometry = {
      parentX,
      slotW,
      totalW,
      startOffset,
      bridgeLeft,
      bridgeWidth,
      bridgeOriginPct,
    };
  }

  return (
    <div className="min-h-screen bg-[#f4f6fa] pb-20">
      {/* Page header & breadcrumb */}
      <div className="max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 mb-3">
          <Link to="/" className="hover:text-[#135cc8] transition-colors">
            {t('navbar.links.home')}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span>{t('navbar.links.institut')}</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-[#002766] font-medium">{t('navbar.links.institute_structure')}</span>
        </div>

        <h1 className="text-xl sm:text-2xl md:text-[28px] font-bold text-[#002766] text-center tracking-tight">
          {getText(STRUCTURE_DATA.title, lang)}
        </h1>
      </div>

      {/* ==================== DESKTOP INTERACTIVE ORG CHART ==================== */}
      <div className="hidden lg:block max-w-[1340px] mx-auto px-6 xl:px-10 pt-4">
        <div className="relative mr-8">
          {/* 1. TOP ROW: Institut kengashi — Rektor — Jamoatchilik kengashi */}
          <div className="flex items-center justify-center">
            <div className="w-[230px] xl:w-[250px] h-[52px] rounded-[8px] bg-[#135cc8] text-white font-semibold text-[15px] flex items-center justify-center text-center px-4 shadow-sm select-none">
              {getText(STRUCTURE_DATA.councils.left, lang)}
            </div>

            <div className="w-6 xl:w-8 h-[1.5px] bg-[#2a6bd1] shrink-0" />

            <Link
              to="/leadership"
              className="w-[230px] xl:w-[250px] h-[52px] rounded-[8px] bg-[#002766] hover:bg-[#001d4d] text-white font-semibold text-[15px] flex items-center justify-center text-center px-4 shadow-sm transition-colors"
            >
              {getText(STRUCTURE_DATA.councils.rector, lang)}
            </Link>

            <div className="w-6 xl:w-8 h-[1.5px] bg-[#2a6bd1] shrink-0" />

            <div className="w-[230px] xl:w-[250px] h-[52px] rounded-[8px] bg-[#135cc8] text-white font-semibold text-[15px] flex items-center justify-center text-center px-4 shadow-sm select-none">
              {getText(STRUCTURE_DATA.councils.right, lang)}
            </div>
          </div>

          {/* 2. UPPER STEM + RIGHT TRUNK LAUNCH */}
          <div className="relative h-[52px]">
            {/* Vertical center stem from Rector down to Prorectors bar */}
            <div className={`absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px ${LINE_COLOR}`} />
            {/* Horizontal branch from center stem to right-side vertical trunk */}
            <div className={`absolute left-1/2 -right-8 top-[22px] h-px ${LINE_COLOR}`} />
            {/* Right-side vertical trunk starts here */}
            <div className={`absolute -right-8 top-[22px] bottom-0 w-px ${LINE_COLOR}`} />
          </div>

          {/* 3. PRORECTORS ROW + EXPANDABLE PILL SUB-DEPARTMENTS */}
          <div className="relative pb-16">
            {/* Continuing right-side vertical trunk */}
            <div className={`absolute -right-8 top-0 bottom-0 w-px ${LINE_COLOR}`} />

            {/* Horizontal distributor bar across the 4 prorector columns */}
            <div className={`absolute left-[12.5%] right-[12.5%] top-0 h-px ${LINE_COLOR}`} />

            {/* 4 Prorector cards */}
            <div className="flex pt-6">
              {STRUCTURE_DATA.prorectors.map((prorector) => {
                const isOpen = expandedId === prorector.id;
                return (
                  <div key={prorector.id} className="w-1/4 px-2.5 relative">
                    {/* Vertical tick from distributor bar */}
                    <div className={`absolute left-1/2 -translate-x-1/2 -top-6 h-6 w-px ${LINE_COLOR}`} />

                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => toggleProrector(prorector.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleProrector(prorector.id);
                        }
                      }}
                      aria-expanded={isOpen}
                      className={`relative min-h-[108px] h-full rounded-[8px] px-4 py-5 flex items-center justify-center text-center cursor-pointer transition-all duration-200 border ${
                        isOpen
                          ? 'bg-white border-[#135cc8]/60 shadow-[0_4px_16px_rgba(19,92,200,0.08)]'
                          : 'bg-[#f8fafd] border-[#c8d4e6] hover:bg-white hover:border-[#9eb3d1]'
                      }`}
                    >
                      <span className="text-[13px] xl:text-[13.5px] leading-[1.45] text-[#41536b] font-normal">
                        {getText(prorector.title, lang)}
                      </span>

                      {/* Circular +/- toggle button */}
                      <span
                        aria-hidden="true"
                        className={`absolute -bottom-[13px] left-1/2 -translate-x-1/2 w-[26px] h-[26px] rounded-full flex items-center justify-center border transition-colors z-10 ${
                          isOpen
                            ? 'bg-[#135cc8] border-[#135cc8] text-white shadow-sm'
                            : 'bg-[#f4f6fa] border-[#9fb2cc] text-[#536987] hover:border-[#135cc8] hover:text-[#135cc8]'
                        }`}
                      >
                        {isOpen ? <Minus className="w-3.5 h-3.5" strokeWidth={2.2} /> : <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Expandable sub-departments (pill cards) with smooth height & staggered entrance */}
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
              }`}
            >
              <div className="overflow-hidden">
                {activeProrector && branchGeometry && (
                  <div key={activeProrector.id} className="relative pt-[60px] mt-[13px] pb-1">
                    {/* Vertical line dropping from active prorector's circular button */}
                    <div
                      className={`absolute top-0 h-[34px] w-px ${LINE_COLOR} animate-structure-line-y`}
                      style={{ left: `${branchGeometry.parentX}%`, marginLeft: '-0.5px' }}
                    />

                    {/* Horizontal bridge growing outward from parent drop point */}
                    {branchGeometry.bridgeWidth > 0 && (
                      <div
                        className={`absolute top-[34px] h-px ${LINE_COLOR} animate-structure-line-x`}
                        style={{
                          left: `${branchGeometry.bridgeLeft}%`,
                          width: `${branchGeometry.bridgeWidth}%`,
                          transformOrigin: `${branchGeometry.bridgeOriginPct}% 50%`,
                          animationDelay: '200ms',
                        }}
                      />
                    )}

                    {/* Pill cards row */}
                    <div
                      className="flex"
                      style={{
                        width: `${branchGeometry.totalW}%`,
                        marginLeft: `${branchGeometry.startOffset}%`,
                      }}
                    >
                      {activeProrector.children.map((child, idx) => {
                        const cardClass = `w-full min-h-[82px] h-full rounded-[42px] px-4 py-3.5 flex items-center justify-center text-center bg-[#f8fafd] hover:bg-white transition-all border ${
                          child.dashed
                            ? 'border-dashed border-[#a9bad3] hover:border-[#135cc8]'
                            : 'border-[#c8d4e6] hover:border-[#9eb3d1]'
                        }`;

                        return (
                          <div
                            key={child.id}
                            className="px-2 relative"
                            style={{ width: `${100 / activeProrector.children.length}%` }}
                          >
                            {/* Vertical tick from horizontal bridge down to pill top */}
                            <div
                              className={`absolute left-1/2 -top-[26px] h-[26px] w-px ${LINE_COLOR} animate-structure-line-y`}
                              style={{ marginLeft: '-0.5px', animationDelay: `${320 + idx * 110}ms` }}
                            />

                            <div
                              className="h-full animate-structure-node-in"
                              style={{ animationDelay: `${400 + idx * 120}ms` }}
                            >
                              {child.href ? (
                                <Link to={child.href} className={cardClass}>
                                  <span className="text-[12px] xl:text-[12.5px] leading-[1.4] text-[#41536b]">
                                    {getText(child.title, lang)}
                                  </span>
                                </Link>
                              ) : (
                                <div className={cardClass}>
                                  <span className="text-[12px] xl:text-[12.5px] leading-[1.4] text-[#41536b]">
                                    {getText(child.title, lang)}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4. DIRECT RECTOR SUBORDINATE ROWS (fed by right-side trunk) */}
          {STRUCTURE_DATA.rectorDirectRows.map((row, rowIdx) => {
            const firstCenterPct = 100 / (row.length * 2);
            return (
              <div key={rowIdx} className="relative pt-7 pb-10">
                {/* Right-side vertical trunk continues straight through every row */}
                <div className={`absolute -right-8 top-0 bottom-0 w-px ${LINE_COLOR}`} />

                {/* Horizontal rail from first card center to right-side trunk */}
                <div
                  className={`absolute top-0 -right-8 h-px ${LINE_COLOR}`}
                  style={{ left: `${firstCenterPct}%` }}
                />

                <div className="flex">
                  {row.map((unit) => {
                    const boxClass =
                      'w-full min-h-[112px] h-full rounded-[8px] px-4 py-4 flex items-center justify-center text-center bg-[#f8fafd] hover:bg-white border border-[#c8d4e6] hover:border-[#9eb3d1] transition-all';

                    return (
                      <div
                        key={unit.id}
                        className="px-2.5 relative"
                        style={{ width: `${100 / row.length}%` }}
                      >
                        {/* Vertical tick from row's horizontal rail */}
                        <div className={`absolute left-1/2 -translate-x-1/2 -top-7 h-7 w-px ${LINE_COLOR}`} />

                        {unit.href ? (
                          <Link to={unit.href} className={boxClass}>
                            <span className="text-[12.5px] xl:text-[13px] leading-[1.45] text-[#41536b]">
                              {getText(unit.title, lang)}
                            </span>
                          </Link>
                        ) : (
                          <div className={boxClass}>
                            <span className="text-[12.5px] xl:text-[13px] leading-[1.45] text-[#41536b]">
                              {getText(unit.title, lang)}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* 5. PEDAGOGIKA OLIY MAKTABI VA FAKULTETLAR (terminates the right-side trunk cleanly) */}
          <div className="relative pt-7">
            {/* Final horizontal rail from center (50%) to right-side trunk */}
            <div className={`absolute left-1/2 -right-8 top-0 h-px ${LINE_COLOR}`} />
            {/* Vertical drop into banner card */}
            <div className={`absolute left-1/2 -translate-x-1/2 top-0 h-7 w-px ${LINE_COLOR}`} />

            {/* Banner card */}
            <div className="flex justify-center">
              <Link
                to="/faculties"
                className="px-8 py-3.5 rounded-[8px] bg-[#002766] hover:bg-[#001d4d] text-white font-semibold text-[14.5px] tracking-wide shadow-sm transition-colors text-center"
              >
                {getText(STRUCTURE_DATA.facultiesHeading, lang)}
              </Link>
            </div>

            {/* Stem & distributor bar for 5 faculties */}
            <div className="relative h-7">
              <div className={`absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px ${LINE_COLOR}`} />
            </div>

            <div className="relative pt-6">
              <div className={`absolute left-[10%] right-[10%] top-0 h-px ${LINE_COLOR}`} />

              <div className="flex">
                {STRUCTURE_DATA.faculties.map((faculty) => (
                  <div key={faculty.id} className="w-1/5 px-2.5 relative flex flex-col items-center">
                    {/* Vertical tick into faculty card */}
                    <div className={`absolute left-1/2 -translate-x-1/2 -top-6 h-6 w-px ${LINE_COLOR}`} />

                    <Link
                      to="/faculties"
                      className="w-full min-h-[84px] rounded-[8px] px-3.5 py-3.5 bg-white hover:border-[#135cc8] border border-[#c8d4e6] transition-all flex items-center justify-center text-center shadow-[0_1px_4px_rgba(15,23,42,0.03)]"
                    >
                      <span className="text-[13px] font-medium leading-[1.4] text-[#1e3a5f]">
                        {getText(faculty.title, lang)}
                      </span>
                    </Link>

                    {/* Connector to Kafedralar pill */}
                    <div className={`h-6 w-px ${LINE_COLOR}`} />

                    <Link
                      to="/departments"
                      className="rounded-full px-6 py-2 bg-[#f8fafd] hover:bg-[#135cc8] hover:text-white hover:border-[#135cc8] border border-[#c8d4e6] text-[12.5px] text-[#41536b] transition-colors text-center"
                    >
                      {getText(STRUCTURE_DATA.departmentsLabel, lang)}
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== MOBILE / TABLET RESPONSIVE TREE ==================== */}
      <div className="lg:hidden max-w-3xl mx-auto px-4 sm:px-6 pt-2 space-y-6">
        {/* Top tier */}
        <div className="flex flex-col items-center gap-3">
          <Link
            to="/leadership"
            className="w-full max-w-xs h-12 rounded-[8px] bg-[#002766] text-white font-semibold text-sm flex items-center justify-center shadow-sm"
          >
            {getText(STRUCTURE_DATA.councils.rector, lang)}
          </Link>
          <div className="grid grid-cols-2 gap-3 w-full max-w-md">
            <div className="h-11 rounded-[8px] bg-[#135cc8] text-white font-medium text-xs sm:text-sm flex items-center justify-center text-center px-3 shadow-sm">
              {getText(STRUCTURE_DATA.councils.left, lang)}
            </div>
            <div className="h-11 rounded-[8px] bg-[#135cc8] text-white font-medium text-xs sm:text-sm flex items-center justify-center text-center px-3 shadow-sm">
              {getText(STRUCTURE_DATA.councils.right, lang)}
            </div>
          </div>
        </div>

        {/* Prorectors accordion */}
        <div className="space-y-3">
          {STRUCTURE_DATA.prorectors.map((prorector) => {
            const isOpen = expandedId === prorector.id;
            return (
              <div key={prorector.id} className="rounded-[10px] border border-[#c8d4e6] bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleProrector(prorector.id)}
                  aria-expanded={isOpen}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left"
                >
                  <span className="text-[13.5px] font-medium text-[#1e3a5f] leading-snug">
                    {getText(prorector.title, lang)}
                  </span>
                  <span
                    className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center border transition-colors ${
                      isOpen
                        ? 'bg-[#135cc8] border-[#135cc8] text-white'
                        : 'bg-[#f4f6fa] border-[#9fb2cc] text-[#536987]'
                    }`}
                  >
                    {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  </span>
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-4 pb-4 pt-3 border-t border-slate-100 bg-[#f8fafd] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {prorector.children.map((child, idx) => (
                        <div
                          key={child.id}
                          className={`rounded-full px-4 py-2.5 text-center text-xs sm:text-[13px] text-[#41536b] bg-white border ${
                            child.dashed ? 'border-dashed border-[#a9bad3]' : 'border-[#c8d4e6]'
                          } ${isOpen ? 'animate-structure-node-in' : ''}`}
                          style={isOpen ? { animationDelay: `${160 + idx * 110}ms` } : undefined}
                        >
                          {child.href ? (
                            <Link to={child.href} className="hover:text-[#135cc8]">
                              {getText(child.title, lang)}
                            </Link>
                          ) : (
                            getText(child.title, lang)
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Direct Rector Subordinates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {STRUCTURE_DATA.rectorDirectRows.flat().map((unit) => {
            const cls =
              'rounded-[8px] px-4 py-3.5 bg-white border border-[#c8d4e6] text-center text-[13px] text-[#41536b] flex items-center justify-center min-h-[68px]';
            return unit.href ? (
              <Link key={unit.id} to={unit.href} className={`${cls} hover:border-[#135cc8]`}>
                {getText(unit.title, lang)}
              </Link>
            ) : (
              <div key={unit.id} className={cls}>
                {getText(unit.title, lang)}
              </div>
            );
          })}
        </div>

        {/* Faculties */}
        <div className="space-y-3 pt-2">
          <Link
            to="/faculties"
            className="block w-full py-3 px-4 rounded-[8px] bg-[#002766] text-white font-semibold text-sm text-center shadow-sm"
          >
            {getText(STRUCTURE_DATA.facultiesHeading, lang)}
          </Link>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STRUCTURE_DATA.faculties.map((faculty) => (
              <div
                key={faculty.id}
                className="rounded-[8px] bg-white border border-[#c8d4e6] p-3.5 flex flex-col items-center gap-2.5 text-center"
              >
                <Link to="/faculties" className="text-[13.5px] font-medium text-[#1e3a5f] hover:text-[#135cc8]">
                  {getText(faculty.title, lang)}
                </Link>
                <Link
                  to="/departments"
                  className="rounded-full px-5 py-1.5 bg-[#f4f6fa] hover:bg-[#135cc8] hover:text-white border border-[#c8d4e6] text-xs text-[#41536b] transition-colors"
                >
                  {getText(STRUCTURE_DATA.departmentsLabel, lang)}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
