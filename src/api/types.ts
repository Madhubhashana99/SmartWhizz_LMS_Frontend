export interface User {
  id: string;
  fullName: string;
  email?: string;
  phone?: string;
  roles: string[];
}

export interface AuthResponse {
  accessToken: string;
  expiresIn: number;
  user: User;
}

export interface InstituteSettings {
  name: string;
  shortName: string;
  contactPhone?: string;
  contactEmail?: string;
  address?: string;
  logoKey?: string;
  bankDetailsText?: string;
  feeDueDay: number;
  receiptPrefix: string;
  allowStudentSelfRegistration: boolean;
  parentsCanDownloadMaterials: boolean;
  privacyPolicyVersion: string;
}

export interface ClassItem {
  id: string;
  teacherId: string;
  teacherName: string;
  name: string;
  subject: string;
  grade?: string;
  medium: string;
  monthlyFee: number;
  capacity?: number;
  status: string;
  scheduleText?: string;
  startsOn: string;
  endsOn?: string;
  enrolmentCount?: number;
  schedules?: {
    id: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    location?: string;
  }[];
}

export interface StudentItem {
  userId: string;
  studentCode: string;
  fullName: string;
  email?: string;
  phoneNumber?: string;
  school?: string;
  grade?: string;
  guardianName?: string;
  guardianPhone?: string;
  status: string;
  createdAt: string;
}

export interface MaterialItem {
  id: string;
  classId: string;
  title: string;
  description?: string;
  type: 'File' | 'Link';
  fileName?: string;
  mimeType?: string;
  sizeBytes?: number;
  url?: string;
  topic?: string;
  weekLabel?: string;
  visible: boolean;
  createdAt: string;
}

export interface QuizItem {
  id: string;
  classId: string;
  className?: string;
  title: string;
  instructions?: string;
  durationMin: number;
  opensAt: string;
  closesAt: string;
  totalMarks: number;
  questionCount?: number;
  status: string;
  publishedAt?: string;
  attempted?: boolean;
}

export interface QuestionItem {
  id: string;
  text: string;
  marks: number;
  options: {
    id: string;
    text: string;
    isCorrect?: boolean;
  }[];
}

export interface SessionItem {
  id: string;
  classId: string;
  className?: string;
  sessionDate: string;
  startTime?: string;
  endTime?: string;
  topic?: string;
  attendanceCount?: number;
  presentCount?: number;
  absentCount?: number;
  lateCount?: number;
}

export interface FeeItem {
  id: string;
  className: string;
  classId: string;
  month: string;
  amountDue: number;
  status: 'Unpaid' | 'Pending' | 'Paid' | 'Overdue' | 'Waived';
  dueDate: string;
  waivedReason?: string;
  payments: {
    id: string;
    amount: number;
    method: string;
    referenceNo?: string;
    paidDate: string;
    status: string;
    receiptNo?: string;
    rejectReason?: string;
    createdAt: string;
  }[];
}

export interface PaymentQueueItem {
  id: string;
  feeRecordId: string;
  className: string;
  month: string;
  studentId: string;
  studentCode: string;
  studentName: string;
  amount: number;
  feeAmountDue: number;
  amountMismatch: boolean;
  method: string;
  referenceNo?: string;
  paidDate: string;
  status: string;
  receiptNo?: string;
  duplicateFlag: boolean;
  rejectReason?: string;
  hasReceiptFile: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  payloadJson?: string;
  createdAt: string;
  readAt?: string;
}

export interface ChildItem {
  studentId: string;
  studentCode: string;
  fullName: string;
  grade?: string;
  school?: string;
  canUploadPayments: boolean;
  linkedAt: string;
}

