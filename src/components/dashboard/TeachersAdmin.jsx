import React, { useState, useRef, useEffect } from 'react';
import { Plus, Search, SlidersHorizontal, Eye, Edit2, Trash2, ChevronDown, X, Upload, Check, BookOpen, Globe, FileDown, GraduationCap, Clock } from 'lucide-react';
import { FaRegUserCircle } from 'react-icons/fa';
import { FiPhone } from 'react-icons/fi';
import { TbMail } from 'react-icons/tb';
import { FaRegFilePdf } from 'react-icons/fa6';
import { teachersAPI, buildTeacherFormData, facultyStaffAPI, buildFacultyStaffFormData, facultiesAPI, departmentsAPI, positionsAPI, getPositionName, resolvePersonPosition, academicDegreesAPI, getFileUrl, localizedField } from '../../api';

const fileToBase64 = (file) => {
  return new Promise((resolve) => {
    if (!file || !(file instanceof File)) return resolve(null);
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
};

const modalI18n = {
  uz: {
    addTeacherTitle: "Yangi o'qituvchi qo'shish",
    editTeacherTitle: "O'qituvchi ma'lumotlarini tahrirlash",
    addDeanTitle: "Yangi dekan qo'shish",
    editDeanTitle: "Dekan ma'lumotlarini tahrirlash",
    uploadPhoto: "Rasm yuklash",
    fullNameLabel: "F.I.O",
    deanFullNameLabel: "Dekan F.I.O",
    fullNamePlaceholder: "To'liq ism-sharifi",
    positionLabel: "Lavozim",
    selectPositionPlaceholder: "Lavozimni tanlang",
    positionFallback: "Lavozim",
    deanPositionFallback: "Fakultet dekani",
    degreeLabel: "Ilmiy daraja",
    deanDegreeLabel: "Ilmiy daraja / unvon",
    selectDegreePlaceholder: "Ilmiy darajani tanlang",
    selectDeanDegreePlaceholder: "Ilmiy darajani tanlang (ixtiyoriy)",
    degreeFallback: "Ilmiy daraja",
    phoneLabel: "Telefon raqami",
    emailLabel: "E-pochtasi",
    emailPlaceholder: "misol@urspi.uz",
    deanEmailPlaceholder: "dekan@urspi.uz",
    cvLabel: "CV fayl (PDF)",
    facultyLabel: "Fakultet",
    selectFacultyPlaceholder: "Fakultetni tanlang",
    facultyFallback: "Fakultet",
    departmentLabel: "Kafedra",
    selectDepartmentPlaceholder: "Kafedrani tanlang",
    departmentFallback: "Kafedra",
    receptionLabel: "Qabul vaqti",
    receptionPlaceholder: "Du-Juma: 14:00-17:00",
    sortOrderLabel: "Saralash tartibi",
    cancel: "Bekor qilish",
    save: "Saqlash",
    enterFullName: "Iltimos, F.I.O ni kiriting",
    enterEmail: "Iltimos, email manzilini kiriting",
    selectFaculty: "Iltimos, fakultetni tanlang",
    selectDepartment: "Iltimos, kafedrani tanlang",
    selectPosition: "Iltimos, lavozimni tanlang",
    enterValidPhone: "Iltimos, to'liq telefon raqamini kiriting",
    emptyPositions: "Lavozimlar ro'yxati bo'sh. Avval «Lavozimlar» bo'limida lavozim qo'shing.",
    teacherSavedSuccess: "Yangi o'qituvchi muvaffaqiyatli qo'shildi",
    teacherUpdatedSuccess: "O'qituvchi ma'lumotlari muvaffaqiyatli tahrirlandi",
    deanSavedSuccess: "Yangi dekan muvaffaqiyatli qo'shildi",
    deanUpdatedSuccess: "Dekan ma'lumotlari muvaffaqiyatli tahrirlandi",
    deletedSuccess: "Muvaffaqiyatli o'chirildi",
    deleteError: "O'chirishda xatolik yuz berdi",
    confirmTitle: "Tasdiqlash",
    facultyAndDept: "Fakultet va Kafedra",
    phone: "Telefon",
    email: "Email",
    deleteConfirmText: (name) => `Siz rostdan ham "${name}" ni o'chirmoqchimisiz?`,
    no: "Yo'q",
    yes: "Ha"
  },
  ru: {
    addTeacherTitle: "Добавить нового преподавателя",
    editTeacherTitle: "Редактировать данные преподавателя",
    addDeanTitle: "Добавить нового декана",
    editDeanTitle: "Редактировать данные декана",
    uploadPhoto: "Загрузить фото",
    fullNameLabel: "Ф.И.О.",
    deanFullNameLabel: "Ф.И.О. декана",
    fullNamePlaceholder: "Полное имя",
    positionLabel: "Должность",
    selectPositionPlaceholder: "Выберите должность",
    positionFallback: "Должность",
    deanPositionFallback: "Декан факультета",
    degreeLabel: "Ученая степень",
    deanDegreeLabel: "Ученая степень / звание",
    selectDegreePlaceholder: "Выберите ученую степень",
    selectDeanDegreePlaceholder: "Выберите ученую степень (необязательно)",
    degreeFallback: "Ученая степень",
    phoneLabel: "Номер телефона",
    emailLabel: "Электронная почта",
    emailPlaceholder: "primer@urspi.uz",
    deanEmailPlaceholder: "dekan@urspi.uz",
    cvLabel: "CV файл (PDF)",
    facultyLabel: "Факультет",
    selectFacultyPlaceholder: "Выберите факультет",
    facultyFallback: "Факультет",
    departmentLabel: "Кафедра",
    selectDepartmentPlaceholder: "Выберите кафедру",
    departmentFallback: "Кафедра",
    receptionLabel: "Дни и часы приема",
    receptionPlaceholder: "Пн-Пт: 14:00-17:00",
    sortOrderLabel: "Порядок сортировки",
    cancel: "Отмена",
    save: "Сохранить",
    enterFullName: "Пожалуйста, введите Ф.И.О.",
    enterEmail: "Пожалуйста, введите адрес электронной почты",
    selectFaculty: "Пожалуйста, выберите факультет",
    selectDepartment: "Пожалуйста, выберите кафедру",
    selectPosition: "Пожалуйста, выберите должность",
    enterValidPhone: "Пожалуйста, введите полный номер телефона",
    emptyPositions: "Список должностей пуст. Сначала добавьте должность в разделе «Должности».",
    teacherSavedSuccess: "Новый преподаватель успешно добавлен",
    teacherUpdatedSuccess: "Данные преподавателя успешно отредактированы",
    deanSavedSuccess: "Новый декан успешно добавлен",
    deanUpdatedSuccess: "Данные декана успешно отредактированы",
    deletedSuccess: "Успешно удалено",
    deleteError: "Ошибка при удалении",
    confirmTitle: "Подтверждение",
    facultyAndDept: "Факультет и кафедра",
    phone: "Телефон",
    email: "Email",
    deleteConfirmText: (name) => `Вы действительно хотите удалить "${name}"?`,
    no: "Нет",
    yes: "Да"
  },
  en: {
    addTeacherTitle: "Add New Teacher",
    editTeacherTitle: "Edit Teacher Details",
    addDeanTitle: "Add New Dean",
    editDeanTitle: "Edit Dean Details",
    uploadPhoto: "Upload photo",
    fullNameLabel: "Full Name",
    deanFullNameLabel: "Dean Full Name",
    fullNamePlaceholder: "Full name",
    positionLabel: "Position",
    selectPositionPlaceholder: "Select position",
    positionFallback: "Position",
    deanPositionFallback: "Dean of Faculty",
    degreeLabel: "Academic Degree",
    deanDegreeLabel: "Academic Degree / Title",
    selectDegreePlaceholder: "Select academic degree",
    selectDeanDegreePlaceholder: "Select academic degree (optional)",
    degreeFallback: "Academic degree",
    phoneLabel: "Phone number",
    emailLabel: "Email",
    emailPlaceholder: "example@urspi.uz",
    deanEmailPlaceholder: "dean@urspi.uz",
    cvLabel: "CV file (PDF)",
    facultyLabel: "Faculty",
    selectFacultyPlaceholder: "Select faculty",
    facultyFallback: "Faculty",
    departmentLabel: "Department",
    selectDepartmentPlaceholder: "Select department",
    departmentFallback: "Department",
    receptionLabel: "Reception Hours",
    receptionPlaceholder: "Mon-Fri: 14:00-17:00",
    sortOrderLabel: "Sort order",
    cancel: "Cancel",
    save: "Save",
    enterFullName: "Please enter full name",
    enterEmail: "Please enter email address",
    selectFaculty: "Please select faculty",
    selectDepartment: "Please select department",
    selectPosition: "Please select position",
    enterValidPhone: "Please enter a valid phone number",
    emptyPositions: "Positions list is empty. Please add a position first in 'Positions' section.",
    teacherSavedSuccess: "New teacher added successfully",
    teacherUpdatedSuccess: "Teacher details updated successfully",
    deanSavedSuccess: "New dean added successfully",
    deanUpdatedSuccess: "Dean details updated successfully",
    deletedSuccess: "Successfully deleted",
    deleteError: "Error while deleting",
    confirmTitle: "Confirmation",
    facultyAndDept: "Faculty & Department",
    phone: "Phone",
    email: "Email",
    deleteConfirmText: (name) => `Are you sure you want to delete "${name}"?`,
    no: "No",
    yes: "Yes"
  }
};

function CustomPositionDropdown({ positions, value, onChange, activeLang = 'uz', placeholder }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const fallbackTitle = activeLang === 'uz' ? 'Lavozim' : activeLang === 'ru' ? 'Должность' : 'Position';
  const defaultPlaceholder = activeLang === 'uz' ? "Lavozimni tanlang" : activeLang === 'ru' ? "Выберите должность" : "Select position";
  const effectivePlaceholder = placeholder || defaultPlaceholder;

  const selectedPos = positions.find(p => String(p.id) === String(value));
  const selectedLabel = selectedPos ? getPositionName(selectedPos, activeLang, fallbackTitle) : effectivePlaceholder;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-11 px-4 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-left text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors flex items-center justify-between cursor-pointer"
      >
        <span className={selectedPos ? "text-slate-800 dark:text-slate-100 font-medium" : "text-slate-400"}>
          {selectedLabel}
        </span>
        <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1.5 max-h-52 overflow-y-auto bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl z-[150] py-1 divide-y divide-slate-100 dark:divide-slate-700/50 animate-fade-in">
          <div
            onClick={() => { onChange(''); setIsOpen(false); }}
            className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-colors ${!value ? 'bg-blue-50/50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium' : 'text-slate-400'}`}
          >
            {effectivePlaceholder}
          </div>
          {positions.map(p => {
            const isSelected = String(p.id) === String(value);
            return (
              <div
                key={p.id}
                onClick={() => { onChange(String(p.id)); setIsOpen(false); }}
                className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-blue-50 dark:hover:bg-slate-700 transition-colors flex items-center justify-between ${isSelected ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium' : 'text-slate-700 dark:text-slate-200'}`}
              >
                <span>{getPositionName(p, activeLang, fallbackTitle)}</span>
                {isSelected && <Check className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function TeachersAdmin() {
  const [activeMenuId, setActiveMenuId] = useState(null);
  const menuRef = useRef(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeanModalOpen, setIsDeanModalOpen] = useState(false);
  const [isDeanMode, setIsDeanMode] = useState(false);
  const [officeHours, setOfficeHours] = useState('10:00-18:00');
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [articleModalOpen, setArticleModalOpen] = useState(false);
  const [articleDeleteModalOpen, setArticleDeleteModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });

  const [imagePreview, setImagePreview] = useState(null);
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [academicDegrees, setAcademicDegrees] = useState([]);

  // Filter states
  const [filterFaculty, setFilterFaculty] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Form states
  const [activeLang, setActiveLang] = useState('uz');
  const t = modalI18n[activeLang] || modalI18n.uz;
  const [fullName, setFullName] = useState({ uz: '', ru: '', en: '' });
  const [phoneNumber, setPhoneNumber] = useState('+998 ');
  const [email, setEmail] = useState('');
  const [facultyId, setFacultyId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [positionId, setPositionId] = useState('');
  const [customPositionTitle, setCustomPositionTitle] = useState({ uz: '', ru: '', en: '' });
  const [academicDegreeId, setAcademicDegreeId] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [photoFile, setPhotoFile] = useState(null);
  const [cvFile, setCvFile] = useState(null);

  const [articles, setArticles] = useState({
    1: [
      { id: 1, title: "Boshlang'ich sinflarda pedagogik texnologiyalar", type: "Xalqaro maqola", journal: "Science and Education", year: "2024", url: "https://doi.org/10.37547/su-ed-01", file: null },
      { id: 2, title: "Ta'lim sifatini oshirish tamoyillari", type: "OAK maqolasi", journal: "Pedagogika jurnali", year: "2023", url: "", file: null }
    ],
    2: [
      { id: 1, title: "Matematik modellashtirish asoslari", type: "Mahalliy maqola", journal: "UrSPI Ilmiy Xabarlari", year: "2025", url: "https://example.com/math-article", file: null }
    ],
    3: []
  });

  const [newArticle, setNewArticle] = useState({
    title: '',
    type: 'Xalqaro maqola',
    journal: '',
    year: new Date().getFullYear().toString(),
    url: '',
    file: null
  });

  const handleAddArticle = (e) => {
    e.preventDefault();
    if (!newArticle.title || !newArticle.journal) return;

    const teacherId = selectedItem.id;
    const newId = Date.now();
    const articleToAdd = {
      id: newId,
      ...newArticle,
      fileName: newArticle.file ? newArticle.file.name : 'maqola.pdf'
    };

    setArticles(prev => ({
      ...prev,
      [teacherId]: [...(prev[teacherId] || []), articleToAdd]
    }));

    setNewArticle({
      title: '',
      type: 'Xalqaro maqola',
      journal: '',
      year: new Date().getFullYear().toString(),
      url: '',
      file: null
    });
    
    showNotification("Maqola muvaffaqiyatli yuklandi");
  };

  const handleConfirmDeleteArticle = () => {
    if (!selectedArticle) return;
    const teacherId = selectedItem.id;
    setArticles(prev => ({
      ...prev,
      [teacherId]: prev[teacherId].filter(art => art.id !== selectedArticle.id)
    }));
    setArticleDeleteModalOpen(false);
    setSelectedArticle(null);
    showNotification("Maqola muvaffaqiyatli o'chirildi");
  };

  const handlePhoneChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.startsWith('998')) {
      val = val.substring(3);
    } else if (val.length === 0) {
      setPhoneNumber('+998 ');
      return;
    }
    val = val.substring(0, 9);
    
    let formatted = '+998 ';
    if (val.length > 0) formatted += val.substring(0, 2);
    if (val.length > 2) formatted += ' ' + val.substring(2, 5);
    if (val.length > 5) formatted += ' ' + val.substring(5, 7);
    if (val.length > 7) formatted += ' ' + val.substring(7, 9);
    
    setPhoneNumber(formatted);
  };
  const extractArray = (payload) => {
    if (!payload) return [];
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload.content)) return payload.content;
    if (Array.isArray(payload.data?.content)) return payload.data.content;
    if (Array.isArray(payload.data)) return payload.data;
    if (Array.isArray(payload.items)) return payload.items;
    if (Array.isArray(payload.result)) return payload.result;
    return [];
  };

  const fetchTeachers = async (currentFacs = faculties, currentDepts = departments, currentPositions = positions) => {
    setLoading(true);
    let apiData = [];
    let facultyStaffData = [];

    try {
      const [res, staffRes] = await Promise.allSettled([
        teachersAPI.getAll(),
        facultyStaffAPI.getAll()
      ]);
      if (res.status === 'fulfilled') {
        apiData = extractArray(res.value);
      }
      if (staffRes.status === 'fulfilled') {
        facultyStaffData = extractArray(staffRes.value);
      }
    } catch (e) {
      console.warn('API error in fetchTeachers:', e.message);
    }

    if (apiData.length === 0) {
      try {
        const res = await teachersAPI.getLanding(0, 100);
        apiData = extractArray(res);
      } catch (e2) {}
    }

    const combinedMap = new Map();

    facultyStaffData.forEach(item => {
      if (item && item.id != null) {
        combinedMap.set(`staff_${item.id}`, { ...item, isFacultyStaff: true });
      }
    });

    apiData.forEach(item => {
      if (item && item.id != null) {
        combinedMap.set(`teacher_${item.id}`, item);
      }
    });

    const rawData = Array.from(combinedMap.values());
    const formatted = rawData.map(teacher => {
      const facObj = currentFacs.find(f => String(f.id) === String(teacher.facultyId || teacher.faculty?.id));
      const deptObj = currentDepts.find(d => String(d.id) === String(teacher.departmentId || teacher.department?.id));
      const posId = teacher.positionId || teacher.position?.id;
      const nestedPos = (teacher.position && typeof teacher.position === 'object') ? teacher.position : null;
      const posObj = (nestedPos && (nestedPos.nameUz || nestedPos.name || nestedPos.nameRu || nestedPos.nameEn || nestedPos.titleUz))
        ? nestedPos
        : (currentPositions.find(p => String(p.id) === String(posId)) || nestedPos);
      const person = { ...teacher, position: posObj || teacher.position };
      const posText = (teacher.positionTitleUz || teacher.positionTitle || posObj?.nameUz || posObj?.name || '').toLowerCase();
      const isDeputy = /o[''`ʼ‘’]?rinbosar|zamestit|заместител|deputy|vice/i.test(posText);
      const isDean = !isDeputy && !!(teacher.isDean || teacher.isFacultyStaff || posText.includes('dekan'));
      const rawImg = teacher.photo || teacher.image || teacher.photoLink || (typeof teacher.photo === 'object' ? teacher.photo?.link || teacher.photo?.url || teacher.photo?.path : '');
      const staffPosLabel = teacher.isFacultyStaff ? localizedField(teacher, 'positionTitle', activeLang, '') : '';
      return {
        id: teacher.id,
        faculty: teacher.facultyName || facObj?.nameUz || facObj?.name || teacher.faculty?.nameUz || teacher.faculty?.name || "Fakultet",
        department: teacher.departmentName || deptObj?.nameUz || deptObj?.name || teacher.department?.nameUz || teacher.department?.name || (teacher.isFacultyStaff || isDean ? "Dekanat" : "Kafedra"),
        position: staffPosLabel || resolvePersonPosition(person, activeLang) || (isDean ? "Fakultet dekani" : "O'qituvchi"),
        fullName: localizedField(teacher, 'fullName', activeLang, teacher.fullNameUz || teacher.fullName || (isDean ? "Fakultet dekani" : "O'qituvchi")),
        phone: teacher.phoneNumber || teacher.phone || "+998 90 123 45 67",
        email: teacher.email || "info@urspi.uz",
        image: getFileUrl(rawImg) || "",
        isFacultyStaff: !!teacher.isFacultyStaff,
        isDean: isDean,
        rawItem: person
      };
    });
    setTeachersList(formatted);
    try {
      const metaMap = JSON.parse(localStorage.getItem('urspi_teacher_positions_map') || '{}');
      formatted.forEach(t => {
        if (t.id) {
          metaMap[String(t.id)] = {
            id: t.id,
            position: t.position,
            positionTitleUz: t.rawItem?.positionTitleUz || t.position,
            positionTitleRu: t.rawItem?.positionTitleRu || '',
            positionTitleEn: t.rawItem?.positionTitleEn || '',
            department: t.department,
            faculty: t.faculty,
            isDean: t.isDean,
            isFacultyStaff: t.isFacultyStaff
          };
        }
      });
      localStorage.setItem('urspi_teacher_positions_map', JSON.stringify(metaMap));
    } catch (e) {}
    setLoading(false);
  };

  const fetchFacultiesAndDepartments = async () => {
    let rawFac = [];
    let rawDept = [];
    let rawPositions = [];
    let rawDegrees = [];
    try {
      const [facRes, deptRes, posRes, degRes] = await Promise.all([
        facultiesAPI.getLanding(0, 50),
        departmentsAPI.getLanding(0, 50),
        positionsAPI.getAll(),
        academicDegreesAPI.getAll()
      ]);
      rawFac = facRes?.data?.content || (Array.isArray(facRes?.data) ? facRes.data : (Array.isArray(facRes) ? facRes : []));
      rawDept = deptRes?.data?.content || (Array.isArray(deptRes?.data) ? deptRes.data : (Array.isArray(deptRes) ? deptRes : []));
      rawPositions = Array.isArray(posRes) ? posRes : (posRes?.data || []);
      rawDegrees = Array.isArray(degRes) ? degRes : (degRes?.data || []);
    } catch (e1) {
      try {
        const [facRes, deptRes, posRes, degRes] = await Promise.all([
          facultiesAPI.getAll(),
          departmentsAPI.getAll(),
          positionsAPI.getAll(),
          academicDegreesAPI.getAll()
        ]);
        rawFac = Array.isArray(facRes) ? facRes : (facRes?.data || []);
        rawDept = Array.isArray(deptRes) ? deptRes : (deptRes?.data || []);
        rawPositions = Array.isArray(posRes) ? posRes : (posRes?.data || []);
        rawDegrees = Array.isArray(degRes) ? degRes : (degRes?.data || []);
      } catch (e2) {}
    }
    
    let loadedFacs = rawFac;
    let loadedDepts = rawDept;
    let mergedPositions = rawPositions;

    if (loadedFacs.length === 0) {
      loadedFacs = rawFac;
    }

    if (loadedDepts.length === 0) {
      loadedDepts = rawDept;
    }

    setFaculties(loadedFacs);
    setDepartments(loadedDepts);
    setPositions(mergedPositions);
    setAcademicDegrees(rawDegrees);
    return { loadedFacs, loadedDepts, rawPositions: mergedPositions, rawDegrees };
  };

  const [teachersList, setTeachersList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const { loadedFacs, loadedDepts, rawPositions } = await fetchFacultiesAndDepartments();
      fetchTeachers(loadedFacs, loadedDepts, rawPositions);
    };
    init();

    const handlePositionsUpdate = async () => {
      const { loadedFacs, loadedDepts, rawPositions } = await fetchFacultiesAndDepartments();
      fetchTeachers(loadedFacs, loadedDepts, rawPositions);
    };
    window.addEventListener('urspi_positions_updated', handlePositionsUpdate);
    return () => window.removeEventListener('urspi_positions_updated', handlePositionsUpdate);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getRowKey = (item) => `${item?.isFacultyStaff ? 'staff' : 'teacher'}_${item?.id}`;

  const toggleMenu = (rowKey) => {
    setActiveMenuId(activeMenuId === rowKey ? null : rowKey);
  };

  const showNotification = (msg, type = 'success') => {
    setNotification({ show: true, message: msg, type });
    setTimeout(() => {
      setNotification({ show: false, message: '', type: 'success' });
    }, 5000);
  };

  const handleSave = async () => {
    if (saving) return;
    const mainFullName = fullName.uz?.trim() || fullName.ru?.trim() || fullName.en?.trim() || '';
    if (!mainFullName) {
      showNotification(t.enterFullName, 'error');
      return;
    }
    if (!email?.trim()) {
      showNotification(t.enterEmail, 'error');
      return;
    }
    if (!facultyId) {
      showNotification(t.selectFaculty, 'error');
      return;
    }
    if (!departmentId) {
      showNotification(t.selectDepartment, 'error');
      return;
    }
    if (!positionId) {
      showNotification(t.selectPosition, 'error');
      return;
    }
    const phoneDigits = phoneNumber.replace(/\D/g, '');
    const hasPhoneInput = phoneDigits.length > 0 && phoneDigits !== '998';
    if (hasPhoneInput && phoneDigits.length < 9) {
      showNotification(t.enterValidPhone, 'error');
      return;
    }
    if (positions.length === 0) {
      showNotification(t.emptyPositions, 'error');
      return;
    }
    setSaving(true);
    try {
      let base64Photo = imagePreview || "";
      if (photoFile) {
        const b64 = await fileToBase64(photoFile);
        if (b64) base64Photo = b64;
      }

      const facObj = faculties.find(f => String(f.id) === String(facultyId));
      const deptObj = departments.find(d => String(d.id) === String(departmentId));
      const posObj = positions.find(p => String(p.id) === String(positionId));

      const fullNameUz = fullName.uz?.trim() || mainFullName;
      const fullNameRu = fullName.ru?.trim() || mainFullName;
      const fullNameEn = fullName.en?.trim() || mainFullName;
      const normalizedPhone = hasPhoneInput
        ? (phoneDigits.startsWith('998') ? `+${phoneDigits}` : `+998${phoneDigits}`)
        : '';

      const posNameUz = getPositionName(posObj, 'uz', '');
      const posNameRu = getPositionName(posObj, 'ru', '');
      const posNameEn = getPositionName(posObj, 'en', '');

      try {
        const payloadData = {
          fullNameUz,
          fullNameRu,
          fullNameEn,
          phoneNumber: normalizedPhone,
          email: email.trim(),
          facultyId,
          departmentId,
          positionId,
          academicDegreeId,
          positionTitleUz: posNameUz,
          positionTitleRu: posNameRu,
          positionTitleEn: posNameEn,
          photo: photoFile || selectedItem?.rawItem?.photoLink || selectedItem?.rawItem?.photo || '',
          cv: cvFile,
          sortOrder: Number(sortOrder) || 0,
        };

        let savedResult = null;
        if (editMode && selectedItem) {
          savedResult = await teachersAPI.update(selectedItem.id, payloadData);
        } else {
          savedResult = await teachersAPI.create(payloadData);
        }

        try {
          const targetId = selectedItem ? selectedItem.id : (savedResult?.data?.id || savedResult?.id);
          if (targetId) {
            const metaMap = JSON.parse(localStorage.getItem('urspi_teacher_positions_map') || '{}');
            metaMap[String(targetId)] = {
              id: targetId,
              position: posNameUz,
              positionTitleUz: posNameUz,
              positionTitleRu: posNameRu,
              positionTitleEn: posNameEn,
              department: deptObj?.nameUz || '',
              faculty: facObj?.nameUz || '',
            };
            localStorage.setItem('urspi_teacher_positions_map', JSON.stringify(metaMap));
          }
        } catch (e) {}
      } catch (apiErr) {
        console.warn('Backend API save failed:', apiErr.message);
        showNotification(apiErr.message || "Backendga saqlashda xatolik yuz berdi", 'error');
        return;
      }

      setFilterFaculty('');
      setFilterDepartment('');
      setSearchQuery('');

      showNotification(editMode ? t.teacherUpdatedSuccess : t.teacherSavedSuccess);
      setIsModalOpen(false);
      setPhotoFile(null);
      setCvFile(null);
      window.dispatchEvent(new Event('urspi_teachers_updated'));
      fetchTeachers();
    } catch (e) {
      console.error(e);
      showNotification(e.message || "Xatolik yuz berdi", 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDean = async () => {
    if (saving) return;
    const mainFullName = fullName.uz?.trim() || fullName.ru?.trim() || fullName.en?.trim() || '';
    if (!mainFullName) {
      showNotification(t.enterFullName, 'error');
      return;
    }
    if (!email?.trim()) {
      showNotification(t.enterEmail, 'error');
      return;
    }
    if (!facultyId) {
      showNotification(t.selectFaculty, 'error');
      return;
    }
    const isCustomPosition = positionId === '__custom__' && !!customPositionTitle.uz?.trim();
    if (!positionId && !customPositionTitle.uz?.trim()) {
      showNotification(t.selectPosition, 'error');
      return;
    }
    const phoneDigits = phoneNumber.replace(/\D/g, '');
    const hasPhoneInput = phoneDigits.length > 0 && phoneDigits !== '998';
    if (hasPhoneInput && phoneDigits.length < 9) {
      showNotification(t.enterValidPhone, 'error');
      return;
    }

    setSaving(true);
    try {
      const posObj = isCustomPosition ? null : positions.find(p => String(p.id) === String(positionId));

      const fullNameUz = fullName.uz?.trim() || mainFullName;
      const fullNameRu = fullName.ru?.trim() || mainFullName;
      const fullNameEn = fullName.en?.trim() || mainFullName;
      const normalizedPhone = hasPhoneInput
        ? (phoneDigits.startsWith('998') ? `+${phoneDigits}` : `+998${phoneDigits}`)
        : '';

      const posNameUz = posObj
        ? getPositionName(posObj, 'uz', "Fakultet dekani")
        : (customPositionTitle.uz?.trim() || "Fakultet dekani");
      const posNameRu = posObj
        ? getPositionName(posObj, 'ru', "Декан факультета")
        : (customPositionTitle.ru?.trim() || posNameUz || "Декан факультета");
      const posNameEn = posObj
        ? getPositionName(posObj, 'en', "Dean of Faculty")
        : (customPositionTitle.en?.trim() || posNameUz || "Dean of Faculty");

      try {
        const payloadData = {
          fullNameUz,
          fullNameRu,
          fullNameEn,
          phoneNumber: normalizedPhone,
          email: email.trim(),
          photo: photoFile || selectedItem?.rawItem?.photoLink || selectedItem?.rawItem?.photo || '',
          cv: cvFile,
          positionTitleUz: posNameUz || "Dekan",
          positionTitleRu: posNameRu || "Декан",
          positionTitleEn: posNameEn || "Dean",
          sortOrder: Number(sortOrder) || 1,
          facultyId,
        };

        if (editMode && selectedItem) {
          if (selectedItem.isFacultyStaff || selectedItem.rawItem?.isFacultyStaff) {
            await facultyStaffAPI.update(selectedItem.id, payloadData);
          } else {
            await teachersAPI.update(selectedItem.id, {
              ...payloadData,
              facultyId,
              departmentId: departmentId || selectedItem.rawItem?.departmentId || selectedItem.rawItem?.department?.id,
              positionId: posObj ? posObj.id : undefined,
              academicDegreeId,
            });
          }
        } else {
          await facultyStaffAPI.create(payloadData);
        }
      } catch (apiErr) {
        console.warn('FacultyStaff API save warning:', apiErr.message);
        showNotification(apiErr.message || "Backendga saqlashda xatolik yuz berdi", 'error');
        return;
      }

      showNotification(editMode ? t.deanUpdatedSuccess : t.deanSavedSuccess);
      setIsDeanModalOpen(false);
      setPhotoFile(null);
      setCvFile(null);
      window.dispatchEvent(new Event('urspi_teachers_updated'));
      fetchTeachers();
    } catch (e) {
      console.error(e);
      showNotification(e.message || "Xatolik yuz berdi", 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedItem || deleting) return;
    setDeleting(true);
    try {
      if (selectedItem.isFacultyStaff || selectedItem.rawItem?.isFacultyStaff) {
        await facultyStaffAPI.delete(selectedItem.id);
      } else {
        await teachersAPI.delete(selectedItem.id);
      }
      showNotification(t.deletedSuccess);
      setDeleteModalOpen(false);
      setSelectedItem(null);
      window.dispatchEvent(new Event('urspi_teachers_updated'));
      fetchTeachers();
    } catch (e) {
      console.warn("API delete warning:", e.message);
      showNotification(e.message || t.deleteError, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const idOrEmpty = (value) => (value == null || value === '' ? '' : String(value));

  const normalizeTextKey = (val) =>
    String(val || '')
      .toLowerCase()
      .trim()
      .replace(/[''`ʼ‘’ʻ]/g, "'")
      .replace(/\s+/g, ' ');

  const fillFormFromPerson = (src, displayItem) => {
    const raw = src || {};
    setFullName({
      uz: raw.fullNameUz || raw.fullName || displayItem?.fullName || '',
      ru: raw.fullNameRu || '',
      en: raw.fullNameEn || ''
    });
    setPhoneNumber(raw.phoneNumber || raw.phone || displayItem?.phone || '+998 ');
    setEmail(raw.email || displayItem?.email || '');

    let resolvedFacultyId = idOrEmpty(raw.faculty?.id ?? raw.facultyId);
    if (!resolvedFacultyId) {
      const targetFacName = normalizeTextKey(raw.facultyName || raw.faculty?.nameUz || raw.faculty?.name || displayItem?.faculty);
      if (targetFacName && targetFacName !== 'fakultet') {
        const matchedFac = faculties.find(f =>
          [f.nameUz, f.nameRu, f.nameEn, f.name].some(n => normalizeTextKey(n) === targetFacName)
        );
        if (matchedFac) resolvedFacultyId = String(matchedFac.id);
      }
    }
    setFacultyId(resolvedFacultyId);
    setDepartmentId(idOrEmpty(raw.department?.id ?? raw.departmentId));

    const directPosId = (raw.position && typeof raw.position === 'object')
      ? raw.position.id
      : (raw.positionObj?.id ?? raw.positionId);

    const rawPosUz = raw.positionTitleUz || raw.positionTitle || (typeof raw.position === 'string' ? raw.position : '') || displayItem?.position || '';
    const rawPosRu = raw.positionTitleRu || '';
    const rawPosEn = raw.positionTitleEn || '';
    setCustomPositionTitle({ uz: rawPosUz, ru: rawPosRu, en: rawPosEn });

    let resolvedPosId = idOrEmpty(directPosId);
    if (!resolvedPosId && rawPosUz) {
      const targetPosKey = normalizeTextKey(rawPosUz);
      const matchedPos = positions.find(p =>
        [
          p.nameUz, p.titleUz, p.name, p.title, p.nameRu, p.nameEn,
          getPositionName(p, 'uz', ''),
          getPositionName(p, 'ru', ''),
          getPositionName(p, 'en', '')
        ].some(n => normalizeTextKey(n) === targetPosKey)
      ) || (
        (targetPosKey === 'fakultet dekani' || targetPosKey === 'dekan')
          ? positions.find(p => {
              const k = normalizeTextKey(p.nameUz || p.titleUz || p.name || '');
              return (k === 'dekan' || k === 'fakultet dekani') && !k.includes("o'rinbosar");
            })
          : null
      );
      if (matchedPos) {
        resolvedPosId = String(matchedPos.id);
      } else {
        resolvedPosId = '__custom__';
      }
    }
    setPositionId(resolvedPosId);
    setAcademicDegreeId(idOrEmpty(raw.academicDegree?.id ?? raw.academicDegreeId));
    setOfficeHours(raw.officeHours || raw.receptionTime || '10:00-18:00');
    setSortOrder(raw.sortOrder ?? (raw.isFacultyStaff || displayItem?.isFacultyStaff ? 1 : 0));
  };

  const openViewModal = async (item) => {
    const isStaff = !!(item.isFacultyStaff || item.rawItem?.isFacultyStaff);
    setSelectedItem(item);
    setActiveMenuId(null);
    setViewModalOpen(true);
    setViewLoading(true);
    try {
      const res = isStaff
        ? await facultyStaffAPI.getById(item.id)
        : await teachersAPI.getById(item.id);
      const full = res?.data || res;
      if (full && (full.id != null || full.fullNameUz || full.fullName)) {
        const merged = { ...item.rawItem, ...full, isFacultyStaff: isStaff, isDean: isStaff || item.isDean };
        const facObj = faculties.find(f => String(f.id) === String(merged.facultyId || merged.faculty?.id));
        const deptObj = departments.find(d => String(d.id) === String(merged.departmentId || merged.department?.id));
        const rawImg = merged.photoLink || merged.photo || merged.image || '';
        setSelectedItem(prev => prev && String(prev.id) === String(item.id) && Boolean(prev.isFacultyStaff) === isStaff
          ? {
              ...prev,
              fullName: localizedField(merged, 'fullName', activeLang, merged.fullNameUz || merged.fullName || prev.fullName),
              position: merged.positionTitleUz || merged.positionTitle || resolvePersonPosition(merged, activeLang) || prev.position,
              faculty: merged.facultyName || facObj?.nameUz || facObj?.name || merged.faculty?.nameUz || merged.faculty?.name || prev.faculty,
              department: merged.departmentName || deptObj?.nameUz || deptObj?.name || merged.department?.nameUz || merged.department?.name || (isStaff ? 'Dekanat' : prev.department),
              phone: merged.phoneNumber || merged.phone || prev.phone,
              email: merged.email || prev.email,
              image: getFileUrl(rawImg) || prev.image,
              rawItem: merged,
            }
          : prev
        );
      }
    } catch (e) {
      console.warn('Failed to load full record for view:', e.message);
    } finally {
      setViewLoading(false);
    }
  };

  const openEditModal = async (item) => {
    const isStaff = !!(item.isFacultyStaff || item.rawItem?.isFacultyStaff);
    setEditMode(true);
    setSelectedItem(item);
    setImagePreview(item.image || null);
    setPhotoFile(null);
    setCvFile(null);
    fillFormFromPerson(item.rawItem, item);

    setActiveLang('uz');
    setActiveMenuId(null);
    if (isStaff) {
      setIsDeanMode(true);
      setIsDeanModalOpen(true);
    } else {
      setIsDeanMode(false);
      setIsModalOpen(true);
    }

    try {
      const res = isStaff
        ? await facultyStaffAPI.getById(item.id)
        : await teachersAPI.getById(item.id);
      const full = res?.data || res;
      if (full && (full.id != null || full.fullNameUz || full.fullName)) {
        const merged = { ...item.rawItem, ...full, isFacultyStaff: isStaff, isDean: isStaff || item.isDean };
        setSelectedItem(prev => prev ? { ...prev, isFacultyStaff: isStaff, rawItem: merged } : prev);
        fillFormFromPerson(merged, item);
        const url = getFileUrl(full.photoLink || full.photo || full.image);
        if (url) setImagePreview(url);
      }
    } catch (e) {
      console.warn('Failed to load full teacher record for edit:', e.message);
    }
  };

  const openAddModal = () => {
    setEditMode(false);
    setIsDeanMode(false);
    setSelectedItem(null);
    setImagePreview(null);
    setPhotoFile(null);
    setCvFile(null);

    setFullName({ uz: '', ru: '', en: '' });
    setPhoneNumber('+998 ');
    setEmail('');
    setFacultyId('');
    setDepartmentId('');
    setPositionId('');
    setCustomPositionTitle({ uz: '', ru: '', en: '' });
    setAcademicDegreeId('');
    setOfficeHours('');
    setSortOrder(0);

    setActiveLang('uz');
    setActiveMenuId(null);
    setIsModalOpen(true);
  };

  const openAddDeanModal = () => {
    setEditMode(false);
    setIsDeanMode(true);
    setSelectedItem(null);
    setImagePreview(null);
    setPhotoFile(null);
    setCvFile(null);

    setFullName({ uz: '', ru: '', en: '' });
    setPhoneNumber('+998 ');
    setEmail('');
    setFacultyId('');
    setDepartmentId('');

    const deanPos = positions.find(p => {
      const name = (p.nameUz || p.name || p.titleUz || '').toLowerCase();
      return name.includes('dekan') && !name.includes("o'rinbosari");
    });
    setPositionId(deanPos ? String(deanPos.id) : (positions[0]?.id ? String(positions[0].id) : ''));
    setCustomPositionTitle({ uz: '', ru: '', en: '' });
    setAcademicDegreeId('');
    setOfficeHours('10:00-18:00');
    setSortOrder(1);

    setActiveLang('uz');
    setActiveMenuId(null);
    setIsDeanModalOpen(true);
  };

  const filteredTeachers = teachersList.filter(teacher => {
    const matchesFaculty = !filterFaculty || 
      String(teacher.rawItem?.faculty?.id || teacher.rawItem?.facultyId) === String(filterFaculty);
    
    const matchesDepartment = !filterDepartment || 
      String(teacher.rawItem?.department?.id || teacher.rawItem?.departmentId) === String(filterDepartment);
    
    const matchesSearch = !searchQuery || 
      (teacher.fullName && teacher.fullName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (teacher.position && teacher.position.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (teacher.email && teacher.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (teacher.phone && teacher.phone.includes(searchQuery));
      
    return matchesFaculty && matchesDepartment && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-fade-in relative">
      {/* Notification Toast */}
      {notification.show && (
        <div className={`fixed top-5 left-1/2 -translate-x-1/2 shadow-xl border rounded-xl px-4 py-3 flex items-center gap-3 animate-fade-in z-[200] ${
          notification.type === 'error'
            ? 'bg-red-50 dark:bg-red-900/95 border-red-200 dark:border-red-800 text-red-800 dark:text-red-100'
            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
        }`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
            notification.type === 'error'
              ? 'bg-red-100 dark:bg-red-800 text-red-600 dark:text-red-200'
              : 'bg-emerald-100 text-emerald-500'
          }`}>
            {notification.type === 'error' ? <X className="w-5 h-5" /> : <Check className="w-5 h-5" />}
          </div>
          <span className="font-medium">{notification.message}</span>
        </div>
      )}

      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">O'qituvchilar</h2>
        
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={openAddModal}
            className="flex items-center gap-2 bg-[#0eb99c] hover:bg-[#0ba087] text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            O'qituvchi qo'shish
          </button>

          <button 
            onClick={openAddDeanModal}
            className="flex items-center gap-2 bg-[#0066cc] hover:bg-[#0052a3] text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Dekan qo'shish
          </button>
        </div>
      </div>

      {/* Filters section */}
      <div className="flex flex-wrap gap-4 items-center w-full">
        <div className="flex-1 min-w-[200px] relative">
          <select 
            value={filterFaculty}
            onChange={(e) => {
              setFilterFaculty(e.target.value);
              setFilterDepartment('');
            }}
            className="w-full h-11 px-4 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 outline-none focus:border-[#0eb99c] transition-colors appearance-none cursor-pointer"
          >
            <option value="">Barcha fakultetlar</option>
            {faculties.map(f => (
              <option key={f.id} value={f.id}>
                {f.nameUz || f.name || "Fakultet"}
              </option>
            ))}
          </select>
          <ChevronDown className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
        
        <div className="flex-1 min-w-[200px] relative">
          <select 
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className="w-full h-11 px-4 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 outline-none focus:border-[#0eb99c] transition-colors appearance-none cursor-pointer"
          >
            <option value="">Barcha kafedralar</option>
            {departments
              .filter(d => !filterFaculty || String(d.faculty?.id || d.facultyId) === String(filterFaculty))
              .map(d => (
                <option key={d.id} value={d.id}>
                  {d.nameUz || d.name || "Kafedra"}
                </option>
              ))
            }
          </select>
          <ChevronDown className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>

        <div className="flex-1 min-w-[200px] relative">
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="O'qituvchi yoki dekanni izlash" 
            className="w-full h-11 pl-4 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 outline-none focus:border-[#0eb99c] transition-colors placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Table section */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto min-h-[260px]">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-800 dark:text-slate-200">
                <th className="border border-slate-200 dark:border-slate-700 py-4 px-6 font-semibold w-16 text-center">№</th>
                <th className="border border-slate-200 dark:border-slate-700 py-4 px-6 font-semibold text-center w-20">Rasm</th>
                <th className="border border-slate-200 dark:border-slate-700 py-4 px-6 font-semibold">Fakultet</th>
                <th className="border border-slate-200 dark:border-slate-700 py-4 px-6 font-semibold">Kafedra / Dekanat</th>
                <th className="border border-slate-200 dark:border-slate-700 py-4 px-6 font-semibold">Lavozim</th>
                <th className="border border-slate-200 dark:border-slate-700 py-4 px-6 font-semibold">F.I.O</th>
                <th className="border border-slate-200 dark:border-slate-700 py-4 px-6 font-semibold text-center w-24">Amallar</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredTeachers.map((teacher, index) => {
                const rowKey = getRowKey(teacher);
                const dropdownPosClass = index === 0
                  ? 'top-2'
                  : (index >= filteredTeachers.length - 1 && filteredTeachers.length > 2)
                    ? 'bottom-2'
                    : 'top-1/2 -translate-y-1/2';
                return (
                <tr key={rowKey} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="border border-slate-200 dark:border-slate-700 py-4 px-6 text-slate-600 dark:text-slate-400 font-medium text-center">{index + 1}</td>
                  <td className="border border-slate-200 dark:border-slate-700 p-0 text-center w-20">
                    <div className="w-20 h-24 bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto overflow-hidden">
                      {teacher.image ? (
                        <img src={teacher.image} alt={teacher.fullName} className="w-full h-full object-cover object-top" />
                      ) : (
                        <span className="text-sm font-semibold text-slate-400">
                          {teacher.fullName.charAt(0)}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="border border-slate-200 dark:border-slate-700 py-4 px-6 text-slate-600 dark:text-slate-400">{teacher.faculty}</td>
                  <td className="border border-slate-200 dark:border-slate-700 py-4 px-6 text-slate-600 dark:text-slate-400">{teacher.department}</td>
                  <td className="border border-slate-200 dark:border-slate-700 py-4 px-6 text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <span>{teacher.position}</span>
                      {teacher.isDean && (
                        <span className="px-2 py-0.5 text-xs font-semibold rounded bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 inline-block">
                          Dekan
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="border border-slate-200 dark:border-slate-700 py-4 px-6 text-slate-800 dark:text-slate-200 font-medium">{teacher.fullName}</td>
                  <td className="border border-slate-200 dark:border-slate-700 py-4 px-6 text-center relative">
                    <button 
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenu(rowKey);
                      }}
                      className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <SlidersHorizontal className="w-4 h-4" />
                    </button>

                    {/* Dropdown Menu */}
                    {activeMenuId === rowKey && (
                      <div 
                        ref={menuRef}
                        className={`absolute right-[80%] ${dropdownPosClass} w-48 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 py-2 z-50 animate-fade-in`}
                        style={{ animationDuration: '0.2s' }}
                      >
                        <button 
                          onClick={() => { setSelectedItem(teacher); setActiveMenuId(null); setArticleModalOpen(true); }}
                          className="w-full flex items-center gap-3 px-4 py-2 text-sm font-medium text-purple-600 dark:text-purple-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                        >
                          <GraduationCap className="w-4 h-4" />
                          Ilmiy faoliyat
                        </button>
                        <button 
                          onClick={() => openViewModal(teacher)}
                          className="w-full flex items-center gap-3 px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          Ko'rish
                        </button>
                        <button 
                          onClick={() => openEditModal(teacher)}
                          className="w-full flex items-center gap-3 px-4 py-2 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                          Tahrirlash
                        </button>
                        <button 
                          onClick={() => { setSelectedItem(teacher); setActiveMenuId(null); setDeleteModalOpen(true); }}
                          className="w-full flex items-center gap-3 px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          O'chirish
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {viewModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-[20px] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col md:flex-row p-5 md:p-7 gap-6 md:gap-10">
            <button 
              onClick={() => setViewModalOpen(false)} 
              className="absolute top-4 right-4 p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full text-slate-500 transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>
            
            {/* Left: Image Frame */}
            <div className="w-full md:w-[240px] shrink-0 mt-6 md:mt-0">
              <div className="w-full md:w-[240px] aspect-[4/5] mx-auto rounded-2xl border-[3px] border-[#0c1f4a] dark:border-blue-500 p-1 bg-white dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                {selectedItem.image ? (
                  <img src={selectedItem.image} alt={selectedItem.fullName} className="w-full h-full object-cover rounded-xl object-top" />
                ) : (
                  <div className="w-full h-full rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <span className="text-6xl font-bold text-slate-300 dark:text-slate-600">
                      {selectedItem.fullName.charAt(0)}
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Right: Content */}
            <div className="w-full flex flex-col justify-center py-2">
              <div className="mb-6 text-center md:text-left">
                <span className="inline-block px-4 py-1.5 rounded-full bg-blue-50/50 dark:bg-blue-900/30 text-[#3b82f6] border border-blue-200/60 dark:border-blue-800/50 text-[13px] font-semibold mb-3">
                  {selectedItem.position}
                </span>
                <h2 className="text-[26px] md:text-[32px] font-bold text-[#0c1f4a] dark:text-slate-100 uppercase tracking-tight leading-tight">
                  {selectedItem.fullName}
                </h2>
              </div>
              
              <div className="space-y-4 text-slate-600 dark:text-slate-300 font-medium bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                {viewLoading && (
                  <p className="text-xs text-slate-400">Ma'lumotlar yangilanmoqda...</p>
                )}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm shrink-0">
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">{t.facultyAndDept}</p>
                    <p className="text-slate-800 dark:text-slate-200 font-medium">{selectedItem.faculty}, {selectedItem.department}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm shrink-0">
                    <FiPhone className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">{t.phone}</p>
                    <p className="text-slate-800 dark:text-slate-200 font-medium">{selectedItem.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm shrink-0">
                    <TbMail className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">{t.email}</p>
                    <p className="text-slate-800 dark:text-slate-200 font-medium">{selectedItem.email}</p>
                  </div>
                </div>
                {(selectedItem.rawItem?.cvLink || selectedItem.rawItem?.cv) && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm shrink-0">
                      <FaRegFilePdf className="w-5 h-5 text-red-500" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">CV</p>
                      <a
                        href={getFileUrl(selectedItem.rawItem?.cvLink || selectedItem.rawItem?.cv)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:underline font-medium text-sm"
                      >
                        CV faylni ochish
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModalOpen && selectedItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-xl max-w-sm w-full p-6 text-center border border-slate-200 dark:border-slate-700">
            <button 
              onClick={() => setDeleteModalOpen(false)} 
              className="absolute top-4 right-4 p-2 bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full text-slate-500 dark:text-slate-400 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-16 h-16 mx-auto bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4 mt-2">
              <Trash2 className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">{t.confirmTitle}</h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
              {t.deleteConfirmText(selectedItem.fullName)}
            </p>
            <div className="flex items-center justify-center gap-3">
              <button 
                onClick={() => setDeleteModalOpen(false)} 
                disabled={deleting}
                className="flex-1 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-medium rounded-xl transition-colors disabled:opacity-50"
              >
                {t.no}
              </button>
              <button 
                onClick={handleDelete} 
                disabled={deleting}
                className="flex-1 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl transition-colors shadow-sm disabled:opacity-50"
              >
                {deleting ? '...' : t.yes}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                {editMode ? t.editTeacherTitle : t.addTeacherTitle}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {/* Image Upload */}
              <div className="flex flex-col items-center justify-center gap-2">
                <label className="w-24 h-24 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all overflow-hidden relative group">
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0];
                        setPhotoFile(file);
                        setImagePreview(URL.createObjectURL(file));
                      }
                    }}
                  />
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-slate-400 group-hover:text-blue-500 mb-1" />
                      <span className="text-[10px] text-slate-500 group-hover:text-blue-500 font-medium text-center leading-tight">
                        {t.uploadPhoto} <span className="text-red-500">*</span>
                      </span>
                    </>
                  )}
                </label>
              </div>

              {/* Language Tabs */}
              <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
                {[
                  { id: 'uz', label: "O'zbekcha" },
                  { id: 'ru', label: 'Русский' },
                  { id: 'en', label: 'English' }
                ].map(lang => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setActiveLang(lang.id)}
                    className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${
                      activeLang === lang.id
                        ? 'border-[#0eb99c] text-[#0eb99c]'
                        : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>

              {/* Form Fields */}
              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.fullNameLabel} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FaRegUserCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input 
                      type="text" 
                      value={fullName[activeLang] || ''}
                      onChange={(e) => setFullName({ ...fullName, [activeLang]: e.target.value })}
                      placeholder={t.fullNamePlaceholder} 
                      className="w-full h-11 pl-11 pr-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.positionLabel} <span className="text-red-500">*</span>
                  </label>
                  <CustomPositionDropdown 
                    positions={positions}
                    value={positionId}
                    onChange={(val) => setPositionId(val)}
                    activeLang={activeLang}
                    placeholder={t.selectPositionPlaceholder}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.degreeLabel} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={academicDegreeId}
                      onChange={(e) => setAcademicDegreeId(e.target.value)}
                      className="w-full h-11 px-4 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">{t.selectDegreePlaceholder}</option>
                      {academicDegrees.map(d => (
                        <option key={d.id} value={d.id}>{localizedField(d, 'name', activeLang, t.degreeFallback)}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.phoneLabel} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input 
                      type="text" 
                      value={phoneNumber}
                      onChange={handlePhoneChange}
                      placeholder="+998 94 237 03 73" 
                      className="w-full h-11 pl-11 pr-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.emailLabel} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <TbMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.emailPlaceholder} 
                      className="w-full h-11 pl-11 pr-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{t.cvLabel}</label>
                  <div className="relative">
                    <FaRegFilePdf className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => {
                        if (e.target.files?.[0]) setCvFile(e.target.files[0]);
                      }}
                      className="w-full h-11 pl-11 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                  </div>
                  {cvFile && (
                    <p className="text-xs text-slate-500 mt-1">{cvFile.name}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.facultyLabel} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select 
                      value={facultyId}
                      onChange={(e) => {
                        setFacultyId(e.target.value);
                        setDepartmentId('');
                      }}
                      className="w-full h-11 px-4 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">{t.selectFacultyPlaceholder}</option>
                      {faculties.map(f => (
                        <option key={f.id} value={f.id}>
                          {localizedField(f, 'name', activeLang, f.nameUz || f.name || t.facultyFallback)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.departmentLabel} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select 
                      value={departmentId}
                      onChange={(e) => setDepartmentId(e.target.value)}
                      className="w-full h-11 px-4 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">{t.selectDepartmentPlaceholder}</option>
                      {(() => {
                        const filtered = departments.filter(d => !facultyId || String(d.faculty?.id || d.facultyId || d.faculty_id) === String(facultyId));
                        const listToDisplay = (filtered.length > 0 || !facultyId) ? filtered : departments;
                        return listToDisplay.map(d => (
                          <option key={d.id} value={d.id}>
                            {localizedField(d, 'name', activeLang, d.nameUz || d.name || t.departmentFallback)}
                          </option>
                        ));
                      })()}
                    </select>
                    <ChevronDown className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{t.sortOrderLabel}</label>
                  <input
                    type="number"
                    min="0"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value === '' ? 0 : Number(e.target.value))}
                    placeholder="0"
                    className="w-full h-11 px-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <button
                onClick={() => setIsModalOpen(false)}
                disabled={saving}
                className="px-5 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors disabled:opacity-50"
              >
                {t.cancel}
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#0eb99c] hover:bg-[#0ba087] rounded-xl transition-colors shadow-sm disabled:opacity-50"
              >
                {saving ? '...' : t.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Dekan Modal */}
      {isDeanModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                {editMode ? t.editDeanTitle : t.addDeanTitle}
              </h3>
              <button 
                onClick={() => setIsDeanModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {/* Image Upload */}
              <div className="flex flex-col items-center justify-center gap-2">
                <label className="w-24 h-24 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all overflow-hidden relative group">
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0];
                        setPhotoFile(file);
                        setImagePreview(URL.createObjectURL(file));
                      }
                    }}
                  />
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-slate-400 group-hover:text-blue-500 mb-1" />
                      <span className="text-[10px] text-slate-500 group-hover:text-blue-500 font-medium text-center leading-tight">
                        {t.uploadPhoto} <span className="text-red-500">*</span>
                      </span>
                    </>
                  )}
                </label>
              </div>

              {/* Language Tabs */}
              <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
                {[
                  { id: 'uz', label: "O'zbekcha" },
                  { id: 'ru', label: 'Русский' },
                  { id: 'en', label: 'English' }
                ].map(lang => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setActiveLang(lang.id)}
                    className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${
                      activeLang === lang.id
                        ? 'border-[#0066cc] text-[#0066cc]'
                        : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>

              {/* Form Fields */}
              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.deanFullNameLabel} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FaRegUserCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input 
                      type="text" 
                      value={fullName[activeLang] || ''}
                      onChange={(e) => setFullName({ ...fullName, [activeLang]: e.target.value })}
                      placeholder={t.fullNamePlaceholder} 
                      className="w-full h-11 pl-11 pr-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.facultyLabel} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select 
                      value={facultyId}
                      onChange={(e) => setFacultyId(e.target.value)}
                      className="w-full h-11 px-4 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">{t.selectFacultyPlaceholder}</option>
                      {faculties.map(f => (
                        <option key={f.id} value={f.id}>
                          {localizedField(f, 'name', activeLang, f.nameUz || f.name || t.facultyFallback)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.positionLabel} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={positionId}
                      onChange={(e) => setPositionId(e.target.value)}
                      className="w-full h-11 px-4 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">{t.selectPositionPlaceholder}</option>
                      {positionId === '__custom__' && customPositionTitle.uz && (
                        <option value="__custom__">
                          {customPositionTitle[activeLang] || customPositionTitle.uz}
                        </option>
                      )}
                      {positions.map(p => (
                        <option key={p.id} value={String(p.id)}>{getPositionName(p, activeLang, t.deanPositionFallback)}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.deanDegreeLabel}
                  </label>
                  <div className="relative">
                    <select
                      value={academicDegreeId}
                      onChange={(e) => setAcademicDegreeId(e.target.value)}
                      className="w-full h-11 px-4 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors appearance-none cursor-pointer"
                    >
                      <option value="">{t.selectDeanDegreePlaceholder}</option>
                      {academicDegrees.map(d => (
                        <option key={d.id} value={d.id}>{localizedField(d, 'name', activeLang, t.degreeFallback)}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.receptionLabel}
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input 
                      type="text" 
                      value={officeHours}
                      onChange={(e) => setOfficeHours(e.target.value)}
                      placeholder={t.receptionPlaceholder} 
                      className="w-full h-11 pl-11 pr-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.phoneLabel} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input 
                      type="text" 
                      value={phoneNumber}
                      onChange={handlePhoneChange}
                      placeholder="+998 94 237 03 73" 
                      className="w-full h-11 pl-11 pr-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.emailLabel} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <TbMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.deanEmailPlaceholder} 
                      className="w-full h-11 pl-11 pr-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{t.cvLabel}</label>
                  <div className="relative">
                    <FaRegFilePdf className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => {
                        if (e.target.files?.[0]) setCvFile(e.target.files[0]);
                      }}
                      className="w-full h-11 pl-11 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                  </div>
                  {cvFile && (
                    <p className="text-xs text-slate-500 mt-1">{cvFile.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{t.sortOrderLabel}</label>
                  <input
                    type="number"
                    min="0"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value === '' ? 0 : Number(e.target.value))}
                    placeholder="0"
                    className="w-full h-11 px-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-blue-500 outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <button
                onClick={() => setIsDeanModalOpen(false)}
                disabled={saving}
                className="px-5 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors disabled:opacity-50"
              >
                {t.cancel}
              </button>
              <button
                onClick={handleSaveDean}
                disabled={saving}
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#0066cc] hover:bg-[#0052a3] rounded-xl transition-colors shadow-sm disabled:opacity-50"
              >
                {saving ? '...' : t.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scientific Activity Modal */}
      {articleModalOpen && selectedItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl shadow-xl overflow-hidden flex flex-col h-[85vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <BookOpen className="w-6 h-6 text-[#0eb99c]" />
                <div>
                  <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                    Ilmiy faoliyat va maqolalar
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    O'qituvchi: <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedItem.fullName}</span>
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setArticleModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content: Two Columns */}
            <div className="flex-1 p-6 overflow-y-auto flex flex-col md:flex-row gap-6 min-h-0">
              {/* Left column: Article List */}
              <div className="flex-1 flex flex-col min-w-0">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                  Yuklangan maqolalar
                  <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs px-2.5 py-0.5 rounded-full font-bold">
                    {(articles[selectedItem.id] || []).length}
                  </span>
                </h4>
                
                <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                  {(articles[selectedItem.id] || []).length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-10">
                      <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
                        <BookOpen className="w-6 h-6" />
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Hozircha maqolalar yuklanmagan</p>
                    </div>
                  ) : (
                    (articles[selectedItem.id] || []).map((art) => (
                      <div key={art.id} className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-start gap-4 hover:shadow-sm transition-all">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap gap-2 items-center">
                            <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                              {art.type}
                            </span>
                            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
                              {art.year}-yil
                            </span>
                          </div>
                          <h5 className="font-semibold text-slate-800 dark:text-slate-100 text-sm leading-snug truncate">
                            {art.title}
                          </h5>
                          <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                            Jurnal: {art.journal}
                          </p>
                          {art.url && (
                            <a 
                              href={art.url} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="text-[11px] text-blue-500 hover:text-blue-600 inline-flex items-center gap-1 font-medium"
                            >
                              <Globe className="w-3 h-3" />
                              Maqola havolasi
                            </a>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-1.5 shrink-0">
                          {art.fileName && (
                            <button 
                              title="Faylni yuklab olish"
                              type="button"
                              className="p-1.5 text-slate-500 hover:text-[#0eb99c] hover:bg-[#0eb99c]/10 rounded-lg transition-colors"
                            >
                              <FileDown className="w-4 h-4" />
                            </button>
                          )}
                          <button 
                            type="button"
                            onClick={() => { setSelectedArticle(art); setArticleDeleteModalOpen(true); }}
                            title="O'chirish"
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Right column: Add article form */}
              <div className="w-full md:w-[360px] border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 pt-6 md:pt-0 md:pl-6 shrink-0 flex flex-col">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                  Yangi maqola qo'shish
                </h4>
                
                <form onSubmit={handleAddArticle} className="space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Maqola nomi</label>
                      <input 
                        type="text" 
                        required
                        value={newArticle.title}
                        onChange={(e) => setNewArticle(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Mavzuni kiriting" 
                        className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-[#0eb99c] outline-none text-sm transition-colors" 
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Turi</label>
                        <select 
                          value={newArticle.type}
                          onChange={(e) => setNewArticle(prev => ({ ...prev, type: e.target.value }))}
                          className="w-full h-10 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-[#0eb99c] outline-none text-xs transition-colors appearance-none cursor-pointer"
                        >
                          <option value="Xalqaro maqola">Xalqaro</option>
                          <option value="OAK maqolasi">OAK</option>
                          <option value="Mahalliy maqola">Mahalliy</option>
                          <option value="Tezis">Tezis</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Nashr yili</label>
                        <input 
                          type="number" 
                          required
                          value={newArticle.year}
                          onChange={(e) => setNewArticle(prev => ({ ...prev, year: e.target.value }))}
                          placeholder="2024" 
                          className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-[#0eb99c] outline-none text-sm transition-colors" 
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Jurnal / Konferensiya nomi</label>
                      <input 
                        type="text" 
                        required
                        value={newArticle.journal}
                        onChange={(e) => setNewArticle(prev => ({ ...prev, journal: e.target.value }))}
                        placeholder="Science and Education jurnali" 
                        className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-[#0eb99c] outline-none text-sm transition-colors" 
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Maqola havolasi (URL / DOI)</label>
                      <input 
                        type="url" 
                        value={newArticle.url}
                        onChange={(e) => setNewArticle(prev => ({ ...prev, url: e.target.value }))}
                        placeholder="https://doi.org/10.123..." 
                        className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-[#0eb99c] outline-none text-sm transition-colors" 
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Fayl yuklash (PDF)</label>
                      <label className="h-20 w-full rounded-xl border border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all p-2 text-center">
                        <input 
                          type="file" 
                          accept=".pdf"
                          className="hidden" 
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setNewArticle(prev => ({ ...prev, file: e.target.files[0] }));
                            }
                          }}
                        />
                        <Upload className="w-5 h-5 text-slate-400 mb-1" />
                        <span className="text-[11px] text-slate-500 font-medium truncate max-w-full px-2">
                          {newArticle.file ? newArticle.file.name : "Faylni tanlang (.pdf)"}
                        </span>
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full h-10 mt-4 bg-[#0eb99c] hover:bg-[#0ba087] text-white rounded-xl font-medium text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Maqola qo'shish
                  </button>
                </form>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 shrink-0 text-right">
              <button
                onClick={() => setArticleModalOpen(false)}
                className="px-5 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
              >
                Yopish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Article Delete Confirmation Modal */}
      {articleDeleteModalOpen && selectedArticle && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-xl max-w-sm w-full p-6 text-center border border-slate-200 dark:border-slate-700">
            <button 
              onClick={() => { setArticleDeleteModalOpen(false); setSelectedArticle(null); }} 
              className="absolute top-4 right-4 p-2 bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full text-slate-500 dark:text-slate-400 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="w-16 h-16 mx-auto bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4 mt-2">
              <Trash2 className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">Tasdiqlash</h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6 leading-relaxed text-sm">
              Siz rostdan ham <span className="text-red-500 font-semibold">"{selectedArticle.title}"</span> maqolasini o'chirmoqchimisiz?
            </p>
            <div className="flex items-center justify-center gap-3">
              <button 
                onClick={() => { setArticleDeleteModalOpen(false); setSelectedArticle(null); }} 
                className="flex-1 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-medium rounded-xl transition-colors text-sm"
              >
                Yo'q
              </button>
              <button 
                onClick={handleConfirmDeleteArticle} 
                className="flex-1 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl transition-colors shadow-sm text-sm"
              >
                Ha
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
