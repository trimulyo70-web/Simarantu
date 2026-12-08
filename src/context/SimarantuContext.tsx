import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import {
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
} from '../lib/firestoreError';
import {
  INITIAL_ACADEMIC_YEARS,
  INITIAL_ALUMNI,
  INITIAL_ASSET_ACTIVITIES,
  INITIAL_ASSETS,
  INITIAL_ASSESSMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_AUDIT_LOGS,
  INITIAL_CLASSES,
  INITIAL_GUIDANCE,
  INITIAL_HUMAS,
  INITIAL_JOURNALS,
  INITIAL_KESISWAAN,
  INITIAL_LETTERS,
  INITIAL_SCHEDULES,
  INITIAL_SCHOOL_PROFILE,
  INITIAL_SERVICE_REQUESTS,
  INITIAL_STUDENTS,
  INITIAL_SUBJECTS,
  INITIAL_TEACHERS,
  INITIAL_USERS,
} from '../data/seedData';
import type {
  AcademicYear,
  AccountStatus,
  AlumniRecord,
  AppNotification,
  AssetActivityRecord,
  AssessmentRecord,
  AuditLogRecord,
  HumasContentRecord,
  KesiswaanRecord,
  LetterRecord,
  ModuleId,
  ScheduleRecord,
  SchoolAssetRecord,
  SchoolClassRecord,
  SchoolProfile,
  ServiceRequestRecord,
  StudentAttendanceRecord,
  StudentGuidanceRecord,
  StudentRecord,
  SubjectRecord,
  TeacherStaffRecord,
  TeachingJournalRecord,
  UserAccount,
  UserRole,
} from '../types/simarantu';
import { canAccessBK, getDefaultModuleForRole, ROLE_LABELS } from '../utils/rbac';
import { ToastStack, type ToastItem } from '../components/ui/ConfirmModal';

const SUPER_ADMIN_EMAIL = 'trimulyo70@guru.sma.belajar.id';
const SIM_STORAGE_KEY = 'simarantu_sim_v2';

export interface SimarantuDataState {
  schoolProfile: SchoolProfile;
  academicYears: AcademicYear[];
  users: UserAccount[];
  students: StudentRecord[];
  teachers: TeacherStaffRecord[];
  classes: SchoolClassRecord[];
  subjects: SubjectRecord[];
  schedules: ScheduleRecord[];
  journals: TeachingJournalRecord[];
  assessments: AssessmentRecord[];
  attendance: StudentAttendanceRecord[];
  kesiswaan: KesiswaanRecord[];
  guidance: StudentGuidanceRecord[];
  assets: SchoolAssetRecord[];
  assetActivities: AssetActivityRecord[];
  humas: HumasContentRecord[];
  letters: LetterRecord[];
  serviceRequests: ServiceRequestRecord[];
  alumni: AlumniRecord[];
  auditLogs: AuditLogRecord[];
}

function getDefaultDataState(): SimarantuDataState {
  return {
    schoolProfile: INITIAL_SCHOOL_PROFILE,
    academicYears: INITIAL_ACADEMIC_YEARS,
    users: INITIAL_USERS,
    students: INITIAL_STUDENTS,
    teachers: INITIAL_TEACHERS,
    classes: INITIAL_CLASSES,
    subjects: INITIAL_SUBJECTS,
    schedules: INITIAL_SCHEDULES,
    journals: INITIAL_JOURNALS,
    assessments: INITIAL_ASSESSMENTS,
    attendance: INITIAL_ATTENDANCE,
    kesiswaan: INITIAL_KESISWAAN,
    guidance: INITIAL_GUIDANCE,
    assets: INITIAL_ASSETS,
    assetActivities: INITIAL_ASSET_ACTIVITIES,
    humas: INITIAL_HUMAS,
    letters: INITIAL_LETTERS,
    serviceRequests: INITIAL_SERVICE_REQUESTS,
    alumni: INITIAL_ALUMNI,
    auditLogs: INITIAL_AUDIT_LOGS,
  };
}

export type CollectionKey =
  | 'academicYears'
  | 'users'
  | 'students'
  | 'teachers'
  | 'classes'
  | 'subjects'
  | 'schedules'
  | 'journals'
  | 'assessments'
  | 'attendance'
  | 'kesiswaan'
  | 'guidance'
  | 'assets'
  | 'assetActivities'
  | 'humas'
  | 'letters'
  | 'serviceRequests'
  | 'alumni';

const FIRESTORE_COLLECTION_MAP: Record<CollectionKey, string> = {
  academicYears: 'academic_years',
  users: 'users',
  students: 'students',
  teachers: 'teachers',
  classes: 'classes',
  subjects: 'subjects',
  schedules: 'schedules',
  journals: 'teaching_journals',
  assessments: 'assessments',
  attendance: 'student_attendance',
  kesiswaan: 'kesiswaan_records',
  guidance: 'student_guidance',
  assets: 'assets',
  assetActivities: 'asset_activities',
  humas: 'humas_contents',
  letters: 'letters',
  serviceRequests: 'service_requests',
  alumni: 'alumni',
};

interface SimarantuContextValue {
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  currentUser: UserAccount | null;
  isSimulationMode: boolean;
  isLoadingData: boolean;
  activeModule: ModuleId;
  setActiveModule: (mod: ModuleId) => void;
  data: SimarantuDataState;
  notifications: AppNotification[];
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  enterSimulationMode: (role?: UserRole) => void;
  switchSimulationRole: (role: UserRole) => void;
  exitSimulationMode: () => void;
  updatePendingRequest: (requestedRole: string, nipNisn: string) => Promise<void>;
  saveRecord: <T extends { id: string }>(
    key: CollectionKey,
    record: T,
    isNew: boolean,
    auditModule: string,
    auditAction: string,
    auditSummary: string
  ) => Promise<void>;
  removeRecord: (
    key: CollectionKey,
    id: string,
    auditModule: string,
    auditAction: string,
    auditSummary: string
  ) => Promise<void>;
  updateSchoolProfile: (profile: SchoolProfile) => Promise<void>;
  updateUserRoleAndStatus: (
    targetUser: UserAccount,
    role: UserRole,
    status: AccountStatus
  ) => Promise<void>;
  seedInitialFirestoreData: () => Promise<void>;
  pushToast: (type: ToastItem['type'], message: string) => void;
}

const SimarantuContext = createContext<SimarantuContextValue | null>(null);

export function useSimarantu() {
  const ctx = useContext(SimarantuContext);
  if (!ctx) throw new Error('useSimarantu harus digunakan di dalam SimarantuProvider');
  return ctx;
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

export function SimarantuProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isSimulationMode, setIsSimulationMode] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [data, setData] = useState<SimarantuDataState>(() => {
    try {
      const saved = localStorage.getItem(SIM_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as SimarantuDataState;
      }
    } catch {
      // ignore corrupted local simulation storage
    }
    return getDefaultDataState();
  });

  const pushToast = useCallback((type: ToastItem['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist simulation state cleanly in localStorage only when in simulation mode
  useEffect(() => {
    if (isSimulationMode) {
      try {
        localStorage.setItem(SIM_STORAGE_KEY, JSON.stringify(data));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [data, isSimulationMode]);

  // Boot testConnection & public published Humas fetch
  useEffect(() => {
    testFirestoreConnection();
    const loadPublicHumas = async () => {
      try {
        const q = query(
          collection(db, 'humas_contents'),
          where('approvalStatus', '==', 'published'),
          limit(20)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          const items = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<HumasContentRecord, 'id'>),
          }));
          setData((prev) => ({ ...prev, humas: items }));
        }
      } catch {
        // Keep curated fallback showcase on public portal if empty or offline
      }
    };
    loadPublicHumas();
  }, []);

  const fetchLiveFirestoreData = useCallback(async (userAcc: UserAccount) => {
    if (userAcc.status !== 'active') return;
    setIsLoadingData(true);
    try {
      const safeFetch = async <T extends { id: string }>(
        colName: string,
        fallback: T[],
        allowed = true
      ): Promise<T[]> => {
        if (!allowed) return [];
        try {
          const snap = await getDocs(query(collection(db, colName), limit(100)));
          return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) })) as T[];
        } catch (err) {
          console.warn(`Lewati koleksi ${colName}:`, err);
          return fallback;
        }
      };

      const role = userAcc.role;
      const isSuperOrHead = role === 'super_admin' || role === 'kepala_sekolah';
      const isTU = isSuperOrHead || role === 'kepala_tu' || role === 'operator_bidang';
      const isKurikulum = isSuperOrHead || role === 'wakasek_kurikulum' || role === 'operator_bidang';
      const isKesiswaan = isSuperOrHead || role === 'wakasek_kesiswaan' || role === 'operator_bidang';
      const isSarpras = isSuperOrHead || role === 'koordinator_sarpras' || role === 'kepala_tu' || role === 'operator_bidang';
      const isHumas = isSuperOrHead || role === 'koordinator_humas' || role === 'operator_bidang';

      // Fetch school profile
      try {
        const profSnap = await getDoc(doc(db, 'school_profiles', 'default-profile'));
        if (profSnap.exists()) {
          setData((prev) => ({
            ...prev,
            schoolProfile: {
              id: profSnap.id,
              ...(profSnap.data() as Omit<SchoolProfile, 'id'>),
            },
          }));
        }
      } catch {
        // ignore if not yet seeded
      }

      const [
        academicYears,
        classes,
        subjects,
        schedules,
        assets,
        users,
        students,
        teachers,
        journals,
        assessments,
        attendance,
        kesiswaan,
        guidance,
        assetActivities,
        humas,
        letters,
        serviceRequests,
        alumni,
        auditLogs,
      ] = await Promise.all([
        safeFetch<AcademicYear>('academic_years', []),
        safeFetch<SchoolClassRecord>('classes', []),
        safeFetch<SubjectRecord>('subjects', []),
        safeFetch<ScheduleRecord>('schedules', []),
        safeFetch<SchoolAssetRecord>('assets', []),
        safeFetch<UserAccount>('users', [], isSuperOrHead || isTU),
        safeFetch<StudentRecord>(
          'students',
          [],
          isTU || isKurikulum || isKesiswaan || role === 'guru'
        ),
        safeFetch<TeacherStaffRecord>(
          'teachers',
          [],
          isTU || isKurikulum || isKesiswaan || isSarpras || isHumas || role === 'guru'
        ),
        safeFetch<TeachingJournalRecord>('teaching_journals', [], isKurikulum || role === 'guru'),
        safeFetch<AssessmentRecord>('assessments', [], isKurikulum || role === 'guru'),
        safeFetch<StudentAttendanceRecord>('student_attendance', [], isKesiswaan || role === 'guru'),
        safeFetch<KesiswaanRecord>('kesiswaan_records', [], isKesiswaan || role === 'guru' || isSuperOrHead),
        safeFetch<StudentGuidanceRecord>('student_guidance', [], canAccessBK(role)),
        safeFetch<AssetActivityRecord>('asset_activities', [], isSarpras),
        safeFetch<HumasContentRecord>('humas_contents', []),
        safeFetch<LetterRecord>('letters', [], isTU),
        safeFetch<ServiceRequestRecord>('service_requests', [], isTU),
        safeFetch<AlumniRecord>('alumni', []),
        safeFetch<AuditLogRecord>('audit_logs', [], isSuperOrHead),
      ]);

      setData((prev) => ({
        ...prev,
        academicYears,
        classes,
        subjects,
        schedules,
        assets,
        users,
        students,
        teachers,
        journals,
        assessments,
        attendance,
        kesiswaan,
        guidance,
        assetActivities,
        humas,
        letters,
        serviceRequests,
        alumni,
        auditLogs,
      }));
    } catch (error) {
      pushToast('error', 'Gagal memuat sebagian data dari database.');
      console.error(error);
    } finally {
      setIsLoadingData(false);
    }
  }, [pushToast]);

  // Auth State Subscription
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        if (!isSimulationMode) {
          setCurrentUser(null);
        }
        setAuthReady(true);
        return;
      }

      setIsSimulationMode(false);
      try {
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        const isBootstrap =
          user.email?.toLowerCase() === SUPER_ADMIN_EMAIL && user.emailVerified;

        if (!snap.exists()) {
          const newProfile = {
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || 'Pengguna Baru',
            photoURL: user.photoURL || '',
            role: (isBootstrap ? 'super_admin' : 'siswa') as UserRole,
            requestedRole: isBootstrap ? 'super_admin' : 'guru',
            status: (isBootstrap ? 'active' : 'pending') as AccountStatus,
            nipNisn: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newProfile);
          if (isBootstrap) {
            await setDoc(doc(db, 'admins', user.uid), {
              uid: user.uid,
              email: user.email || SUPER_ADMIN_EMAIL,
              grantedBy: user.uid,
              createdAt: serverTimestamp(),
            });
          }
          const resolved: UserAccount = {
            id: user.uid,
            uid: user.uid,
            email: newProfile.email,
            displayName: newProfile.displayName,
            photoURL: newProfile.photoURL,
            role: newProfile.role,
            requestedRole: newProfile.requestedRole,
            status: newProfile.status,
          };
          setCurrentUser(resolved);
          setActiveModule(getDefaultModuleForRole(resolved.role));
          if (resolved.status === 'active') {
            await fetchLiveFirestoreData(resolved);
          }
        } else {
          const existingData = snap.data() as Omit<UserAccount, 'id'>;
          const resolved: UserAccount = {
            id: snap.id,
            ...existingData,
            role: isBootstrap ? 'super_admin' : existingData.role,
            status: isBootstrap ? 'active' : existingData.status,
          };
          setCurrentUser(resolved);
          setActiveModule(getDefaultModuleForRole(resolved.role));
          if (resolved.status === 'active') {
            await fetchLiveFirestoreData(resolved);
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, [fetchLiveFirestoreData, isSimulationMode]);

  // Support ?autostart=1 for automated browser testing
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && !firebaseUser && !currentUser) {
      setIsSimulationMode(true);
      setCurrentUser({
        id: 'sim-admin',
        uid: 'sim-admin',
        email: SUPER_ADMIN_EMAIL,
        displayName: 'Tri Mulyo (Simulasi)',
        role: 'super_admin',
        status: 'active',
      });
      setActiveModule('dashboard');
    }
  }, [firebaseUser, currentUser]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      pushToast('success', 'Berhasil masuk dengan akun Google.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal masuk dengan Google.';
      pushToast('error', `Login dibatalkan atau gagal: ${msg}`);
    }
  }, [pushToast]);

  const signOutUser = useCallback(async () => {
    if (isSimulationMode) {
      setIsSimulationMode(false);
      setCurrentUser(null);
      setActiveModule('dashboard');
      pushToast('info', 'Keluar dari Mode Simulasi Lokal.');
      return;
    }
    try {
      await signOut(auth);
      setCurrentUser(null);
      setActiveModule('dashboard');
      pushToast('info', 'Anda telah keluar dari SIMARANTU.');
    } catch {
      pushToast('error', 'Gagal keluar dari sesi.');
    }
  }, [isSimulationMode, pushToast]);

  const enterSimulationMode = useCallback(
    (role: UserRole = 'super_admin') => {
      setIsSimulationMode(true);
      setCurrentUser({
        id: role === 'guru' ? 'sim-guru-01' : role === 'siswa' ? 'sim-siswa-01' : role === 'orang_tua' ? 'sim-ortu-01' : 'sim-admin',
        uid: role === 'guru' ? 'sim-guru-01' : role === 'siswa' ? 'sim-siswa-01' : role === 'orang_tua' ? 'sim-ortu-01' : 'sim-admin',
        email: `${role}@simulasi.smamaarif1ajibarang.sch.id`,
        displayName: `Pengguna ${ROLE_LABELS[role]}`,
        role,
        status: 'active',
      });
      setActiveModule(getDefaultModuleForRole(role));
      pushToast('info', `Mode Simulasi Lokal aktif sebagai ${ROLE_LABELS[role]}.`);
    },
    [pushToast]
  );

  const switchSimulationRole = useCallback(
    (role: UserRole) => {
      if (!isSimulationMode) return;
      const uidMap: Partial<Record<UserRole, string>> = {
        super_admin: 'sim-admin',
        guru: 'sim-guru-01',
        siswa: 'sim-siswa-01',
        orang_tua: 'sim-ortu-01',
      };
      const uid = uidMap[role] || `sim-${role}`;
      setCurrentUser({
        id: uid,
        uid,
        email: `${role}@simulasi.smamaarif1ajibarang.sch.id`,
        displayName: `Pengguna ${ROLE_LABELS[role]}`,
        role,
        status: 'active',
      });
      setActiveModule(getDefaultModuleForRole(role));
      pushToast('info', `Beralih peran simulasi ke ${ROLE_LABELS[role]}.`);
    },
    [isSimulationMode, pushToast]
  );

  const exitSimulationMode = useCallback(() => {
    setIsSimulationMode(false);
    setCurrentUser(null);
    setActiveModule('dashboard');
  }, []);

  const recordAudit = useCallback(
    async (moduleName: string, action: string, targetSummary: string) => {
      if (!currentUser) return;
      const nowText = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const newLog: AuditLogRecord = {
        id: makeDocId('log'),
        actorUid: currentUser.uid,
        actorName: currentUser.displayName,
        actorRole: currentUser.role,
        module: moduleName,
        action,
        targetSummary: targetSummary.slice(0, 230),
        timestampText: nowText,
      };
      setData((prev) => ({
        ...prev,
        auditLogs: [newLog, ...prev.auditLogs].slice(0, 100),
      }));

      if (!isSimulationMode && firebaseUser) {
        try {
          await setDoc(doc(db, 'audit_logs', newLog.id), {
            actorUid: currentUser.uid,
            actorName: (currentUser.displayName || 'Pengguna').slice(0, 120),
            actorRole: currentUser.role,
            module: moduleName.slice(0, 60),
            action: action.slice(0, 60),
            targetSummary: targetSummary.slice(0, 230),
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          console.warn('Audit log write skipped:', err);
        }
      }
    },
    [currentUser, firebaseUser, isSimulationMode]
  );

  const updatePendingRequest = useCallback(
    async (requestedRole: string, nipNisn: string) => {
      if (!currentUser || isSimulationMode) return;
      const path = `users/${currentUser.uid}`;
      try {
        await updateDoc(doc(db, 'users', currentUser.uid), {
          requestedRole,
          nipNisn,
          updatedAt: serverTimestamp(),
        });
        setCurrentUser((prev) =>
          prev ? { ...prev, requestedRole, nipNisn } : prev
        );
        pushToast('success', 'Permohonan verifikasi role berhasil dikirim ke Admin.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [currentUser, isSimulationMode, pushToast]
  );

  const saveRecord = useCallback(
    async <T extends { id: string }>(
      key: CollectionKey,
      record: T,
      isNew: boolean,
      auditModule: string,
      auditAction: string,
      auditSummary: string
    ) => {
      const id = record.id || makeDocId(key.slice(0, 3));
      const finalRecord = { ...record, id };

      if (!isSimulationMode && firebaseUser) {
        const colName = FIRESTORE_COLLECTION_MAP[key];
        const path = `${colName}/${id}`;
        try {
          const rawEntries = Object.entries(finalRecord as Record<string, unknown>).filter(
            ([k, v]) => k !== 'id' && v !== undefined
          );
          const payload: Record<string, unknown> = Object.fromEntries(rawEntries);
          const needsUpdatedAt = [
            'users',
            'students',
            'teachers',
            'assets',
            'humas',
            'serviceRequests',
            'alumni',
          ].includes(key);
          const hasCreatedAt = key !== 'assets';

          if (isNew) {
            if (hasCreatedAt) payload.createdAt = serverTimestamp();
            if (needsUpdatedAt) payload.updatedAt = serverTimestamp();
            await setDoc(doc(db, colName, id), payload);
          } else {
            if (needsUpdatedAt) {
              payload.updatedAt = serverTimestamp();
            } else {
              delete payload.updatedAt;
            }
            delete payload.createdAt;
            await updateDoc(doc(db, colName, id), payload);
          }
        } catch (err) {
          handleFirestoreError(
            err,
            isNew ? OperationType.CREATE : OperationType.UPDATE,
            path
          );
        }
      }

      setData((prev) => {
        const list = prev[key] as unknown as T[];
        const updated = isNew
          ? [finalRecord, ...list]
          : list.map((item) => (item.id === id ? finalRecord : item));
        return { ...prev, [key]: updated };
      });

      await recordAudit(auditModule, auditAction, auditSummary);
      pushToast('success', `${auditAction} berhasil disimpan.`);
    },
    [firebaseUser, isSimulationMode, pushToast, recordAudit]
  );

  const removeRecord = useCallback(
    async (
      key: CollectionKey,
      id: string,
      auditModule: string,
      auditAction: string,
      auditSummary: string
    ) => {
      if (!isSimulationMode && firebaseUser) {
        const colName = FIRESTORE_COLLECTION_MAP[key];
        const path = `${colName}/${id}`;
        try {
          await deleteDoc(doc(db, colName, id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
      }

      setData((prev) => {
        const list = prev[key] as unknown as Array<{ id: string }>;
        return { ...prev, [key]: list.filter((item) => item.id !== id) };
      });

      await recordAudit(auditModule, auditAction, auditSummary);
      pushToast('info', `${auditAction} berhasil dijalankan.`);
    },
    [firebaseUser, isSimulationMode, pushToast, recordAudit]
  );

  const updateSchoolProfile = useCallback(
    async (profile: SchoolProfile) => {
      if (!isSimulationMode && firebaseUser) {
        const path = 'school_profiles/default-profile';
        try {
          const payload: Record<string, unknown> = { ...profile, updatedAt: serverTimestamp() };
          delete payload.id;
          await setDoc(doc(db, 'school_profiles', 'default-profile'), payload, {
            merge: true,
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
      setData((prev) => ({ ...prev, schoolProfile: profile }));
      await recordAudit('Pengaturan', 'Perbarui Profil Sekolah', profile.name);
      pushToast('success', 'Pengaturan profil sekolah berhasil disimpan.');
    },
    [firebaseUser, isSimulationMode, pushToast, recordAudit]
  );

  const updateUserRoleAndStatus = useCallback(
    async (targetUser: UserAccount, role: UserRole, status: AccountStatus) => {
      if (currentUser && targetUser.uid === currentUser.uid) {
        pushToast('error', 'Pengguna tidak diperbolehkan mengubah role atau status akunnya sendiri.');
        return;
      }

      if (!isSimulationMode && firebaseUser) {
        const path = `users/${targetUser.uid}`;
        try {
          await updateDoc(doc(db, 'users', targetUser.uid), {
            role,
            status,
            updatedAt: serverTimestamp(),
          });
          if (role === 'super_admin' && status === 'active') {
            const adminRef = doc(db, 'admins', targetUser.uid);
            const adminSnap = await getDoc(adminRef);
            if (!adminSnap.exists()) {
              await setDoc(adminRef, {
                uid: targetUser.uid,
                email: targetUser.email,
                grantedBy: currentUser?.uid || '',
                createdAt: serverTimestamp(),
              });
            }
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }

      setData((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.uid === targetUser.uid ? { ...u, role, status } : u
        ),
      }));
      await recordAudit(
        'Pengaturan',
        'Ubah Role & Status Akun',
        `${targetUser.displayName} -> ${ROLE_LABELS[role]} (${status})`
      );
      pushToast('success', `Hak akses ${targetUser.displayName} diperbarui.`);
    },
    [currentUser, firebaseUser, isSimulationMode, pushToast, recordAudit]
  );

  const seedInitialFirestoreData = useCallback(async () => {
    if (isSimulationMode) {
      setData(getDefaultDataState());
      pushToast('success', 'Data simulasi sekolah berhasil direset ke data awal.');
      return;
    }
    if (!firebaseUser || currentUser?.role !== 'super_admin') {
      pushToast('error', 'Hanya Super Admin aktif yang dapat mengisi data awal.');
      return;
    }

    setIsLoadingData(true);
    let currentPath = 'seed_initial_data';
    try {
      const seed = getDefaultDataState();
      const profRef = doc(db, 'school_profiles', 'default-profile');
      currentPath = 'school_profiles/default-profile';
      const existingProf = await getDoc(profRef);
      if (!existingProf.exists()) {
        const profPayload = Object.fromEntries(
          Object.entries({
            ...seed.schoolProfile,
            updatedAt: serverTimestamp(),
          }).filter(([k, v]) => k !== 'id' && v !== undefined)
        );
        await setDoc(profRef, profPayload);
      }

      const writeBatchSet = async (
        colName: string,
        rows: Array<Record<string, unknown>>,
        withCreatedAt = true,
        withUpdatedAt = false,
        ownerField?: 'authorUid' | 'createdByUid'
      ) => {
        for (const r of rows.slice(0, 6)) {
          const docId = String(r.id);
          const docRef = doc(db, colName, docId);
          currentPath = `${colName}/${docId}`;
          const existingSnap = await getDoc(docRef);
          if (existingSnap.exists()) {
            continue;
          }
          const payload = Object.fromEntries(
            Object.entries(r).filter(([k, v]) => k !== 'id' && v !== undefined)
          );
          if (ownerField) {
            payload[ownerField] = firebaseUser.uid;
          }
          if (withCreatedAt) payload.createdAt = serverTimestamp();
          if (withUpdatedAt) payload.updatedAt = serverTimestamp();
          await setDoc(docRef, payload);
        }
      };

      await Promise.all([
        writeBatchSet('academic_years', seed.academicYears as unknown as Array<Record<string, unknown>>, true, false),
        writeBatchSet('classes', seed.classes as unknown as Array<Record<string, unknown>>, true, false),
        writeBatchSet('subjects', seed.subjects as unknown as Array<Record<string, unknown>>, true, false),
        writeBatchSet('students', seed.students as unknown as Array<Record<string, unknown>>, true, true),
        writeBatchSet('teachers', seed.teachers as unknown as Array<Record<string, unknown>>, true, true),
        writeBatchSet('schedules', seed.schedules as unknown as Array<Record<string, unknown>>, true, false),
        writeBatchSet('assets', seed.assets as unknown as Array<Record<string, unknown>>, false, true),
        writeBatchSet('humas_contents', seed.humas as unknown as Array<Record<string, unknown>>, true, true, 'authorUid'),
        writeBatchSet('letters', seed.letters as unknown as Array<Record<string, unknown>>, true, false, 'createdByUid'),
      ]);

      await fetchLiveFirestoreData(currentUser);
      await recordAudit('Sistem', 'Inisialisasi Data Awal', 'Mengisi master data awal SMA Ma’arif NU 1 Ajibarang');
      pushToast('success', 'Data awal sekolah berhasil disimpan ke Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, currentPath);
    } finally {
      setIsLoadingData(false);
    }
  }, [currentUser, fetchLiveFirestoreData, firebaseUser, isSimulationMode, pushToast, recordAudit]);

  const notifications = useMemo<AppNotification[]>(() => {
    const list: AppNotification[] = [];
    const pendingUsers = data.users.filter((u) => u.status === 'pending').length;
    if (pendingUsers > 0 && currentUser?.role === 'super_admin') {
      list.push({
        id: 'notif-users',
        title: `${pendingUsers} Akun Menunggu Aktivasi`,
        detail: 'Tetapkan role pengguna baru di menu Manajemen Pengguna.',
        module: 'pengaturan',
        timeLabel: 'Baru saja',
        unread: true,
      });
    }
    const pendingReq = data.serviceRequests.filter((r) => r.status === 'Diajukan').length;
    if (pendingReq > 0) {
      list.push({
        id: 'notif-tu',
        title: `${pendingReq} Permohonan Layanan TU`,
        detail: 'Pengajuan surat siswa/wali menunggu proses Tata Usaha.',
        module: 'tata_usaha',
        timeLabel: 'Hari ini',
        unread: true,
      });
    }
    const reviewHumas = data.humas.filter((h) => h.approvalStatus === 'review').length;
    if (reviewHumas > 0) {
      list.push({
        id: 'notif-humas',
        title: `${reviewHumas} Publikasi Menunggu Persetujuan`,
        detail: 'Draf berita/pengumuman siap ditinjau Koordinator Humas.',
        module: 'humas',
        timeLabel: 'Hari ini',
        unread: true,
      });
    }
    const damagedAssets = data.assets.filter((a) => a.condition !== 'Baik').length;
    if (damagedAssets > 0) {
      list.push({
        id: 'notif-sarpras',
        title: `${damagedAssets} Aset Perlu Pemeliharaan`,
        detail: 'Periksa status kondisi inventaris di modul Sarpras.',
        module: 'sarpras',
        timeLabel: 'Minggu ini',
        unread: false,
      });
    }
    return list;
  }, [currentUser?.role, data.assets, data.humas, data.serviceRequests, data.users]);

  return (
    <SimarantuContext.Provider
      value={{
        authReady,
        firebaseUser,
        currentUser,
        isSimulationMode,
        isLoadingData,
        activeModule,
        setActiveModule,
        data,
        notifications,
        signInWithGoogle,
        signOutUser,
        enterSimulationMode,
        switchSimulationRole,
        exitSimulationMode,
        updatePendingRequest,
        saveRecord,
        removeRecord,
        updateSchoolProfile,
        updateUserRoleAndStatus,
        seedInitialFirestoreData,
        pushToast,
      }}
    >
      {children}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </SimarantuContext.Provider>
  );
}
