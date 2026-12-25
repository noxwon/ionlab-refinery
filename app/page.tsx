"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  ShieldCheck,
  Sparkles,
  Scale,
  Cpu,
  Layers,
  Ban,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Calculator,
  Upload,
  X,
  Phone,
  Building2,
  FileText,
  ExternalLink,
  FlaskConical,
  Flame,
  Coins,
  BadgeCheck,
  ChevronRight,
  Info,
  Camera,
  Lock,
  RefreshCw,
  Mail,
  Search,
  Award,
  Settings,
  Zap,
  Package,
  Truck,
  CreditCard,
} from "lucide-react";
import {
  TrackType,
  PreprocessOption,
  SettlementType,
  DeliveryMethod,
  TaxOptionType,
  KOREAN_BANKS,
  UploadedPhoto,
  OrderSubmissionPayload,
  formatKRW,
  calculateRefiningEstimate,
  calculateTaxBreakdown,
} from "@/lib/refining-calc";
import ClientTrackerView from "@/components/ClientTrackerView";
import ReceiptModal from "@/components/ReceiptModal";
import AdminDashboardView from "@/components/AdminDashboardView";
import LuxuryGoldWebGL from "@/components/LuxuryGoldWebGL";
import { SEO_FAQ_ITEMS } from "@/lib/seo-data";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    daum?: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    kakao?: any;
  }
}

export default function IonlabRefineryPage() {
  // ---------------------------------------------------------------------------
  // 1. 시뮬레이터 상태 (Section 5) - 그램(g) 단위 & 0.1g 단위 부드러운 슬라이더
  // ---------------------------------------------------------------------------
  const [simTrack, setSimTrack] = useState<TrackType>("plating");
  const [simWeightGrams, setSimWeightGrams] = useState<number>(2000); // 1,000g ~ 5,000g (1g 단위)
  const [simNeedsPreprocess, setSimNeedsPreprocess] = useState<boolean>(false);
  const [simExpectedGold, setSimExpectedGold] = useState<number>(8.0); // 1.0g ~ 30.0g (0.1g 단위)
  const [simGoldPrice, setSimGoldPrice] = useState<number>(171020);
  const [krxMeta, setKrxMeta] = useState<{
    source: string;
    basDd: string;
    changePrice?: number;
    flucRt?: string;
    loading: boolean;
  }>({
    source: "DEFAULT",
    basDd: "",
    loading: true,
  });

  // ---------------------------------------------------------------------------
  // 2. 온라인 작업 접수 폼 상태 (Section 7)
  // ---------------------------------------------------------------------------
  const [clientName, setClientName] = useState<string>("");
  const [clientPhone, setClientPhone] = useState<string>("");
  const [clientEmail, setClientEmail] = useState<string>("");
  const [returningInfo, setReturningInfo] = useState<{
    isReturningCustomer: boolean;
    orderCount: number;
    confirmedGoldGrams: number;
    totalGoldGrams: number;
    lastClientName?: string;
  } | null>(null);

  const [formTrack, setFormTrack] = useState<TrackType>("plating");
  const [formWeightGrams, setFormWeightGrams] = useState<number>(2000);
  const [formPreprocess, setFormPreprocess] =
    useState<PreprocessOption>("none");
  const [settlementType, setSettlementType] =
    useState<SettlementType>("physical_gold");

  // 순금 실물 수령 시: 택배(카카오 우편번호 서비스) 또는 방문 수령 상태
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>("courier");
  const [zonecode, setZonecode] = useState<string>("");
  const [roadAddress, setRoadAddress] = useState<string>("");
  const [detailAddress, setDetailAddress] = useState<string>("");

  // 현금 정산 선택 시: 입금계좌 + 예금주 명의 일치 확인 + 법인 출금 세법/세금공제 상태
  const [bankName, setBankName] = useState<string>("KB국민은행");
  const [bankAccount, setBankAccount] = useState<string>("");
  const [accountHolder, setAccountHolder] = useState<string>("");
  const [accountHolderTouched, setAccountHolderTouched] =
    useState<boolean>(false);
  const [agreedAccountMatch, setAgreedAccountMatch] = useState<boolean>(false);
  const [taxOption, setTaxOption] = useState<TaxOptionType>(
    "personal_withholding_33"
  );
  const [businessNumber, setBusinessNumber] = useState<string>("");
  const [residentBirthPrefix, setResidentBirthPrefix] = useState<string>("");
  const [idCardDeliveryMethod, setIdCardDeliveryMethod] = useState<
    "upload_now" | "send_before_payout"
  >("send_before_payout");
  const [idCardFile, setIdCardFile] = useState<File | null>(null);
  const [agreedTaxPolicy, setAgreedTaxPolicy] = useState<boolean>(false);

  const [memo, setMemo] = useState<string>("");
  const [uploadedPhotos, setUploadedPhotos] = useState<UploadedPhoto[]>([]);
  const [agreedTerms, setAgreedTerms] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // 모달 상태 (접수 영수증 / 의뢰인 로그 조회 / 관리자 대시보드)
  const [receiptData, setReceiptData] =
    useState<OrderSubmissionPayload | null>(null);
  const [trackerOpen, setTrackerOpen] = useState<boolean>(false);
  const [adminOpen, setAdminOpen] = useState<boolean>(false);
  const [aiScannerModalOpen, setAiScannerModalOpen] = useState<boolean>(false);
  const [legalModal, setLegalModal] = useState<"terms" | "privacy" | null>(
    null
  );

  // 휴대전화 본인확인 OTP 상태 (알리고 UQ_0189 · 서버 PHONE_OTP_ENABLED 연동)
  const [phoneOtpEnabled, setPhoneOtpEnabled] = useState<boolean>(false);
  const [otpCode, setOtpCode] = useState<string>("");
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [otpSending, setOtpSending] = useState<boolean>(false);
  const [otpConfirming, setOtpConfirming] = useState<boolean>(false);
  const [otpCooldown, setOtpCooldown] = useState<number>(0);
  const [otpExpiresIn, setOtpExpiresIn] = useState<number>(0);
  const [phoneVerified, setPhoneVerified] = useState<boolean>(false);
  const [phoneVerifyToken, setPhoneVerifyToken] = useState<string>("");
  const [otpFeedback, setOtpFeedback] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [trackerInitial, setTrackerInitial] = useState<{
    email: string;
    phone: string;
    password: string;
  }>({ email: "", phone: "", password: "" });

  const orderFormRef = useRef<HTMLElement | null>(null);
  const simulatorRef = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const detailAddressRef = useRef<HTMLInputElement | null>(null);

  // 의뢰인 성함 입력 시 예금주명을 아직 직접 수정하지 않았다면 자동 동기화
  useEffect(() => {
    if (!accountHolderTouched) {
      setAccountHolder(clientName);
    }
  }, [clientName, accountHolderTouched]);

  // 카카오 우편번호 서비스(postcode.v2.js) 스크립트 로드 (t1.kakaocdn.net 전환)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const scriptId = "kakao-postcode-script";
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src =
        "https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handleOpenKakaoPostcode = () => {
    if (typeof window === "undefined") return;
    const getPostcodeCtor = () =>
      window.kakao?.Postcode || window.daum?.Postcode;

    const openModal = () => {
      const PostcodeCtor = getPostcodeCtor();
      if (PostcodeCtor) {
        new PostcodeCtor({
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          oncomplete: (data: any) => {
            const addr =
              data.userSelectedType === "R"
                ? data.roadAddress
                : data.jibunAddress;
            let extra = "";
            if (data.userSelectedType === "R") {
              if (data.bname !== "" && /[동|로|가]$/g.test(data.bname)) {
                extra += data.bname;
              }
              if (data.buildingName !== "" && data.apartment === "Y") {
                extra +=
                  extra !== "" ? `, ${data.buildingName}` : data.buildingName;
              }
              if (extra !== "") {
                extra = ` (${extra})`;
              }
            }
            setZonecode(data.zonecode || "");
            setRoadAddress(`${addr}${extra}`);
            setTimeout(() => {
              detailAddressRef.current?.focus();
            }, 100);
          },
        }).open();
      }
    };

    if (getPostcodeCtor()) {
      openModal();
    } else {
      const scriptId = "kakao-postcode-script";
      const existing = document.getElementById(
        scriptId
      ) as HTMLScriptElement | null;
      if (existing) {
        existing.addEventListener("load", openModal, { once: true });
      } else {
        const script = document.createElement("script");
        script.id = scriptId;
        script.src =
          "https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";
        script.onload = () => openModal();
        document.body.appendChild(script);
      }
    }
  };

  // KRX 실시간 금 시세 연동
  const fetchLiveGoldPrice = async () => {
    setKrxMeta((prev) => ({ ...prev, loading: true }));
    try {
      const res = await fetch("/api/gold-price", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data?.pricePerGram && Number(data.pricePerGram) > 50000) {
          setSimGoldPrice(Number(data.pricePerGram));
          setKrxMeta({
            source: data.source || "KRX_OPEN_API",
            basDd: data.baseDate || data.basDd || "",
            changePrice: data.change ?? data.changePrice,
            flucRt:
              data.changeRate !== undefined
                ? String(data.changeRate)
                : data.flucRt,
            loading: false,
          });
          return;
        }
      }
    } catch {
      // fallback 유지
    }
    setKrxMeta((prev) => ({ ...prev, loading: false }));
  };

  useEffect(() => {
    fetchLiveGoldPrice();
    // 휴대전화 본인확인 OTP 활성화 여부 조회 (UQ_0189 승인 전 false)
    fetch("/api/verify-phone/config", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.enabled === "boolean") {
          setPhoneOtpEnabled(data.enabled);
        }
      })
      .catch(() => {
        // 기본 비활성 유지
      });
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("view") === "tracker") {
        setTrackerInitial({
          email: params.get("email") || "",
          phone: params.get("phone") || "",
          password: params.get("pw") || "",
        });
        setTrackerOpen(true);
      } else if (params.get("view") === "admin") {
        setAdminOpen(true);
      }
    }
  }, []);

  // 이메일 + 전화번호 입력 시 기존 고객 여부 및 누적 금 추출량 자동 확인
  useEffect(() => {
    const cleanEmail = clientEmail.trim();
    const cleanPhone = clientPhone.replace(/\D/g, "");
    if (!cleanEmail.includes("@") || cleanPhone.length < 9) {
      setReturningInfo(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/customer-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail, phone: clientPhone }),
        });
        const data = await res.json();
        if (data?.isReturningCustomer) {
          setReturningInfo(data);
          if (!clientName.trim() && data.lastClientName) {
            setClientName(data.lastClientName);
          }
        } else {
          setReturningInfo(null);
        }
      } catch {
        setReturningInfo(null);
      }
    }, 450);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientEmail, clientPhone]);

  // 실시간 시뮬레이션 계산 (그램 단위 중량 반영)
  const simResult = useMemo(
    () =>
      calculateRefiningEstimate(
        simTrack,
        simWeightGrams,
        simNeedsPreprocess,
        simExpectedGold,
        simGoldPrice
      ),
    [simTrack, simWeightGrams, simNeedsPreprocess, simExpectedGold, simGoldPrice]
  );

  // 하단 폼의 예상 작업비 계산
  const formEstimate = useMemo(() => {
    const needsPre =
      (formTrack === "plating" && formPreprocess === "solder_removal") ||
      (formTrack === "ic" && formPreprocess === "heatspreader_removal");
    return calculateRefiningEstimate(
      formTrack,
      formWeightGrams,
      needsPre,
      simExpectedGold,
      simGoldPrice
    );
  }, [
    formTrack,
    formWeightGrams,
    formPreprocess,
    simExpectedGold,
    simGoldPrice,
  ]);

  // 현금 정산 선택 시 정련소 매입가(KRX 97.5%) 기준 세법 공제 및 세후 실송금액 계산 (선입금 작업비 이중차감 배제)
  const formTaxBreakdown = useMemo(
    () => calculateTaxBreakdown(formEstimate.cashGoldValue, taxOption),
    [formEstimate.cashGoldValue, taxOption]
  );

  // 의뢰인 성함/업체명과 입금계좌 예금주 명의 일치 여부 실시간 검증
  const isAccountHolderMatched = useMemo(() => {
    const cName = clientName.trim().replace(/\s+/g, "");
    const aHolder = accountHolder.trim().replace(/\s+/g, "");
    if (!cName || !aHolder) return false;
    return cName === aHolder;
  }, [clientName, accountHolder]);

  // 슬라이더 진행률 퍼센트 (부드러운 트랙 그라데이션용)
  const weightProgressPct = useMemo(
    () => ((simWeightGrams - 1000) / (5000 - 1000)) * 100,
    [simWeightGrams]
  );
  const goldProgressPct = useMemo(
    () => ((simExpectedGold - 1) / (30 - 1)) * 100,
    [simExpectedGold]
  );

  const handleTrackSwitch = (nextTrack: TrackType) => {
    setSimTrack(nextTrack);
    setSimNeedsPreprocess(false);
  };

  const applySimToOrderForm = () => {
    setFormTrack(simTrack);
    setFormWeightGrams(simWeightGrams);
    if (!simNeedsPreprocess) {
      setFormPreprocess("none");
    } else {
      setFormPreprocess(
        simTrack === "plating" ? "solder_removal" : "heatspreader_removal"
      );
    }
    orderFormRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const scrollToOrderForm = () => {
    orderFormRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const scrollToSimulator = () => {
    simulatorRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const remainingSlots = 3 - uploadedPhotos.length;
    const selectedFiles = Array.from(files).slice(0, remainingSlots);
    const newPhotos: UploadedPhoto[] = selectedFiles.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name,
      sizeLabel: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
    }));
    setUploadedPhotos((prev) => [...prev, ...newPhotos].slice(0, 3));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemovePhoto = (id: string) => {
    setUploadedPhotos((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  // OTP 재발송 쿨다운 / 유효시간 카운트다운
  useEffect(() => {
    if (otpCooldown <= 0 && otpExpiresIn <= 0) return;
    const timer = window.setInterval(() => {
      setOtpCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      setOtpExpiresIn((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpCooldown, otpExpiresIn]);

  const handleSendPhoneOtp = async () => {
    const cleanPhone = clientPhone.replace(/[^0-9]/g, "");
    if (!/^01[016789]\d{7,8}$/.test(cleanPhone)) {
      setOtpFeedback({
        type: "error",
        text: "올바른 휴대폰 번호(010 등)를 먼저 입력해 주세요.",
      });
      return;
    }
    setOtpSending(true);
    setOtpFeedback(null);
    try {
      const res = await fetch("/api/verify-phone/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleanPhone }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        if (typeof data?.retryAfterSec === "number") {
          setOtpCooldown(data.retryAfterSec);
        }
        setOtpFeedback({
          type: "error",
          text: data?.error || "인증번호 발송에 실패했습니다.",
        });
        return;
      }
      setOtpSent(true);
      setOtpCode("");
      setPhoneVerified(false);
      setPhoneVerifyToken("");
      setOtpCooldown(Number(data.cooldownSec || 60));
      setOtpExpiresIn(Number(data.expiresInSec || 300));
      setOtpFeedback({
        type: "info",
        text: "카카오톡 알림톡으로 6자리 인증번호를 발송했습니다.",
      });
    } catch {
      setOtpFeedback({
        type: "error",
        text: "네트워크 오류로 발송에 실패했습니다. 잠시 후 다시 시도해 주세요.",
      });
    } finally {
      setOtpSending(false);
    }
  };

  const handleConfirmPhoneOtp = async () => {
    const cleanPhone = clientPhone.replace(/[^0-9]/g, "");
    const cleanCode = otpCode.replace(/[^0-9]/g, "");
    if (cleanCode.length !== 6) {
      setOtpFeedback({
        type: "error",
        text: "6자리 인증번호를 정확히 입력해 주세요.",
      });
      return;
    }
    setOtpConfirming(true);
    setOtpFeedback(null);
    try {
      const res = await fetch("/api/verify-phone/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleanPhone, code: cleanCode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.verifyToken) {
        setOtpFeedback({
          type: "error",
          text: data?.error || "인증번호가 일치하지 않습니다.",
        });
        return;
      }
      setPhoneVerified(true);
      setPhoneVerifyToken(String(data.verifyToken));
      setOtpExpiresIn(0);
      setOtpFeedback({
        type: "success",
        text: "휴대전화 본인확인이 완료되었습니다.",
      });
    } catch {
      setOtpFeedback({
        type: "error",
        text: "네트워크 오류로 확인에 실패했습니다.",
      });
    } finally {
      setOtpConfirming(false);
    }
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!clientName.trim()) {
      setFormError("의뢰인 성함 또는 업체명을 입력해 주세요.");
      return;
    }
    if (!clientPhone.trim()) {
      setFormError("연락처(휴대폰 번호)를 입력해 주세요.");
      return;
    }
    if (phoneOtpEnabled && (!phoneVerified || !phoneVerifyToken)) {
      setFormError(
        "스팸 방지 및 본인 확인을 위해 휴대폰 번호 카카오톡 인증을 먼저 완료해 주세요."
      );
      return;
    }
    if (!clientEmail.trim() || !clientEmail.includes("@")) {
      setFormError(
        "작업 로그 조회용 비밀번호를 수신할 정확한 이메일 주소를 입력해 주세요."
      );
      return;
    }

    // 1) 순금 실물 수령 + 택배 수령 선택 시 카카오 우편번호 주소 필수 검증
    if (settlementType === "physical_gold" && deliveryMethod === "courier") {
      if (!zonecode.trim() || !roadAddress.trim()) {
        setFormError(
          "순금 실물 택배 수령을 위해 [우편번호 검색] 버튼을 눌러 수령 주소를 입력해 주세요."
        );
        return;
      }
      if (!detailAddress.trim()) {
        setFormError("순금 안심소포 수령을 위한 상세주소(동·호수·층)를 입력해 주세요.");
        return;
      }
    }

    // 2) 현금 정산 선택 시 계좌번호 + 의뢰인=예금주 일치 + 법인 출금 세법 공제 동의 필수 검증
    if (settlementType === "cash_transfer") {
      if (!bankName.trim() || !bankAccount.trim()) {
        setFormError("현금 정산을 받으실 입금 은행과 계좌번호를 입력해 주세요.");
        return;
      }
      if (!accountHolder.trim()) {
        setFormError("입금 계좌의 예금주 성함(또는 법인명)을 입력해 주세요.");
        return;
      }
      if (!isAccountHolderMatched) {
        setFormError(
          `의뢰인 성함(${clientName.trim()})과 입금계좌 예금주(${accountHolder.trim()})가 일치하지 않습니다. 금융사고 방지 및 법인 출금 규정상 반드시 동일 명의 계좌를 입력해 주세요.`
        );
        return;
      }
      if (!agreedAccountMatch) {
        setFormError(
          "의뢰인 성함과 입금계좌 예금주 명의가 동일함을 확인하는 체크박스에 동의해 주세요."
        );
        return;
      }
      if (taxOption === "business_invoice" && !businessNumber.trim()) {
        setFormError(
          "사업자 세금계산서 정산 선택 시 사업자등록번호를 입력해 주세요."
        );
        return;
      }
      if (
        taxOption !== "business_invoice" &&
        idCardDeliveryMethod === "upload_now" &&
        !idCardFile
      ) {
        setFormError(
          "세무사 원천징수 신고용 신분증 사본 '지금 첨부'를 선택하셨습니다. 신분증 이미지를 선택하시거나 '정산 송금 전 별도 제출'로 변경해 주세요."
        );
        return;
      }
      if (!agreedTaxPolicy) {
        setFormError(
          "법인 출금에 따른 세법 적용 및 세금공제(또는 적격 증빙 확인) 후 송금 방식에 동의해 주세요."
        );
        return;
      }
    }

    if (!agreedTerms) {
      setFormError("위탁 정련 필수 안내사항 동의에 체크해 주세요.");
      return;
    }

    const now = new Date();
    const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}${String(now.getDate()).padStart(2, "0")}`;
    const randCode = Math.floor(1000 + Math.random() * 9000);
    const receiptNumber = `ION-${ymd}-${randCode}`;
    const submittedAt = now.toLocaleString("ko-KR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

    const submissionPayload: OrderSubmissionPayload = {
      receiptNumber,
      submittedAt,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      clientEmail: clientEmail.trim(),
      track: formTrack,
      weight: formEstimate.weight,
      weightGrams: formEstimate.weightGrams,
      preprocessOption: formPreprocess,
      settlementType,
      deliveryMethod:
        settlementType === "physical_gold" ? deliveryMethod : undefined,
      zonecode: settlementType === "physical_gold" ? zonecode.trim() : "",
      roadAddress: settlementType === "physical_gold" ? roadAddress.trim() : "",
      detailAddress:
        settlementType === "physical_gold" ? detailAddress.trim() : "",
      bankName: settlementType === "cash_transfer" ? bankName.trim() : "",
      bankAccount: settlementType === "cash_transfer" ? bankAccount.trim() : "",
      accountHolder:
        settlementType === "cash_transfer" ? accountHolder.trim() : "",
      isAccountHolderMatched:
        settlementType === "cash_transfer" ? isAccountHolderMatched : undefined,
      taxOption: settlementType === "cash_transfer" ? taxOption : undefined,
      taxOptionLabel:
        settlementType === "cash_transfer"
          ? formTaxBreakdown.taxOptionLabel
          : "",
      businessNumber:
        settlementType === "cash_transfer" ? businessNumber.trim() : "",
      residentBirthPrefix:
        settlementType === "cash_transfer" && taxOption !== "business_invoice"
          ? residentBirthPrefix.trim()
          : "",
      idCardDeliveryMethod:
        settlementType === "cash_transfer" && taxOption !== "business_invoice"
          ? idCardFile
            ? "upload_now"
            : idCardDeliveryMethod
          : undefined,
      withholdingTaxAmount:
        settlementType === "cash_transfer"
          ? formTaxBreakdown.withholdingTaxAmount
          : 0,
      finalCashPayout:
        settlementType === "cash_transfer"
          ? formTaxBreakdown.finalCashPayout
          : formEstimate.netClientProfit,
      expectedGold: formEstimate.expectedGold,
      goldPrice: formEstimate.goldPrice,
      memo: memo.trim(),
      phoneVerifyToken: phoneOtpEnabled ? phoneVerifyToken : undefined,
      photoNames:
        uploadedPhotos.length > 0
          ? uploadedPhotos.map((p) => p.name)
          : ["현장 사진 미첨부 (상담 시 전달 예정)"],
      estimate: formEstimate,
    };

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("payload", JSON.stringify(submissionPayload));

      uploadedPhotos.forEach((photo) => {
        formData.append("photos", photo.file);
      });

      if (
        settlementType === "cash_transfer" &&
        taxOption !== "business_invoice" &&
        idCardFile
      ) {
        formData.append("idCardFile", idCardFile);
      }

      const response = await fetch("/api/orders", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();

      setReceiptData({
        ...submissionPayload,
        accessPassword: result?.accessPassword,
        isReturningCustomer: result?.isReturningCustomer,
        previousOrderCount: result?.previousOrderCount,
        cumulativeGoldGrams: result?.cumulativeGoldGrams,
        uploadedPhotoUrls: result?.photoUrls || [],
      });
    } catch {
      setReceiptData(submissionPayload);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060709] pb-20 text-zinc-100 selection:bg-[#D4AF37] selection:text-[#07080A] sm:pb-0">
      {/* =====================================================================
          Section 1. GNB (상단 고정 옵시디언 글래스 바)
      ===================================================================== */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#060709]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6 lg:px-8">
          {/* 좌측 로고 */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#D4AF37]/20 to-[#D4AF37]/5 shadow-lg shadow-black/40">
              <FlaskConical className="h-5 w-5 text-[#E8C96D]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-black tracking-tight text-white sm:text-lg">
                  IONLAB{" "}
                  <span className="luxury-gold-text">
                    REFINERY
                  </span>
                </span>
                <span className="hidden rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-zinc-300 sm:inline-block">
                  PRECISION LAB
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 sm:text-xs">
                소규모 정밀 습식 금 추출 센터
              </p>
            </div>
          </div>

          {/* 중앙 라이브 배지: 펄스닷만 유지 + 합법시설 + KRX 실시간 금시세 */}
          <div className="order-3 flex w-full items-center justify-center lg:order-2 lg:w-auto">
            <div className="luxury-panel inline-flex w-full flex-wrap items-center justify-center gap-2 rounded-2xl px-3.5 py-1.5 text-xs font-medium text-zinc-200 sm:w-auto sm:rounded-full">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              <span className="font-bold text-emerald-300">합법시설</span>
              <span className="text-zinc-600">|</span>
              <span className="text-zinc-300">
                KRX 금 시세:{" "}
                <strong className="font-mono font-semibold text-[#F2D98D]">
                  ₩{formatKRW(simGoldPrice)} / g
                </strong>{" "}
                <span className="hidden text-[11px] text-zinc-400 sm:inline">
                  (
                  {krxMeta.loading
                    ? "KRX 실시간 조회중..."
                    : krxMeta.source === "KRX_OPEN_API"
                      ? `기준일 ${krxMeta.basDd}${
                          krxMeta.flucRt ? ` · ${krxMeta.flucRt}%` : ""
                        }`
                      : "KRX 실시간 연동"}
                  )
                </span>
              </span>
              <button
                type="button"
                onClick={fetchLiveGoldPrice}
                title="KRX 금시세 새로고침"
                className="inline-flex items-center rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-[#F2D98D]"
              >
                <RefreshCw
                  className={`h-3 w-3 ${
                    krxMeta.loading ? "animate-spin text-[#E8C96D]" : ""
                  }`}
                />
              </button>
            </div>
          </div>

          {/* 우측 버튼 */}
          <div className="order-2 flex items-center gap-2 lg:order-3">
            <button
              type="button"
              onClick={() => {
                setTrackerInitial({ email: "", phone: "", password: "" });
                setTrackerOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:border-[#D4AF37]/50 hover:text-[#F2D98D]"
            >
              <Search className="h-3.5 w-3.5 text-[#E8C96D]" />
              <span>작업 로그 · 누적량 조회</span>
            </button>
            <a
              href="https://scan.techplay.blog"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.preventDefault();
                setAiScannerModalOpen(true);
              }}
              className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-zinc-400 transition hover:border-[#D4AF37]/40 hover:text-[#F2D98D] md:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5 text-zinc-500" />
              <span>AI 사전판독</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
            <button
              type="button"
              onClick={scrollToOrderForm}
              className="luxury-gold-btn hidden items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold sm:inline-flex"
            >
              <span>작업 접수하기</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
      {/* =====================================================================
          Section 2. Hero Section (Dark Luxury Metal + 24K Gold Bead + Three.js WebGL)
      ===================================================================== */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#060709] py-14 sm:py-20 lg:py-24">
        {/* 키 비주얼 A: 24K 순금 비드 & 브러시드 티타늄 정밀 계측 판 */}
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/hero-gold-bead.jpg"
            alt="브러시드 티타늄 정밀 저울 위의 순금 비드(Gold Button)"
            className="h-full w-full object-cover object-[72%_center] opacity-90 sm:object-right"
          />
          {/* 좌측 타이포그래피 가독성을 위한 다단 옵시디언 비네팅 */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#060709] via-[#060709]/85 to-[#060709]/25 lg:via-[#060709]/70 lg:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060709] via-transparent to-[#060709]/55" />
        </div>

        {/* Three.js / WebGL 미세 샴페인 골드 파티클 & 정밀 레티클 링 */}
        <LuxuryGoldWebGL />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl text-left">
            <div className="beam-border mb-6 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#0A0C10]/75 px-4 py-1.5 text-xs font-semibold text-[#F2D98D] backdrop-blur-md sm:text-sm">
              <BadgeCheck className="h-4 w-4 text-[#D4AF37]" />
              <span>특허출원 제10-2026-0182129호 기반 정밀 습식 정련</span>
            </div>

            <h1 className="text-3xl font-extrabold leading-[1.16] tracking-tight text-white sm:text-5xl lg:text-[56px]">
              1kg 소량 모재부터
              <span className="luxury-gold-text mt-2 block">
                1인 1배치로 단독 정련
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              정찰제 공임과 단계별 현장 사진·영상 기록으로 의뢰인의 정당한
              수율을 지킵니다.
              <span className="mt-1.5 block text-xs text-zinc-400">
                (표준 98.5~99.5% 골드 비드 추출 · 99.9% 고순도 정제는 별도 상담)
              </span>
            </p>

            <div className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={scrollToSimulator}
                className="luxury-gold-btn inline-flex items-center justify-center gap-2 rounded-xl px-6 py-4 text-sm font-extrabold sm:text-base"
              >
                <Calculator className="h-5 w-5" />
                <span>그램(g) 단위 정밀 수익 계산해보기</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTrackerInitial({ email: "", phone: "", password: "" });
                  setTrackerOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0B0D12]/65 px-6 py-4 text-sm font-semibold text-zinc-100 backdrop-blur-md transition hover:border-[#D4AF37]/50 hover:text-[#F2D98D] sm:text-base"
              >
                <Search className="h-4 w-4 text-[#D4AF37]" />
                <span>내 작업 로그 · 누적 금 추출량 조회</span>
              </button>
            </div>
          </div>

          {/* 3대 핵심 신뢰 지표 (반투명 스모크 글래스 · 아이콘 제거 · 넉넉한 여백) */}
          <div className="mt-16 grid grid-cols-1 gap-5 sm:mt-20 sm:grid-cols-3 sm:gap-7">
            <div
              className="luxury-glass-card beam-border-subtle rounded-2xl p-7 sm:p-8"
              style={{ "--beam-delay": "0s" } as React.CSSProperties}
            >
              <h3 className="text-lg font-bold text-white">
                최소 1kg (1,000g)부터 작업 가능
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300/90">
                대형 제련소가 받지 않는 1kg~5kg 소량 고품위 모재도 1인 1배치(Batch)
                단독 공정으로 다른 물량과 섞지 않고 추출합니다.
              </p>
            </div>

            <div
              className="luxury-glass-card beam-border-subtle rounded-2xl p-7 sm:p-8"
              style={{ "--beam-delay": "-3s" } as React.CSSProperties}
            >
              <h3 className="text-lg font-bold text-white">
                금도금 1일 · IC칩 2일 빠른 정산
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300/90">
                금도금 모재는{" "}
                <strong className="text-[#F2D98D]">
                  당일 오전 11시까지 접수·입고된 건에 한해 1일 안에 끝냅니다
                </strong>
                (이후 접수분은 익일). IC/BGA 칩은 48시간 안에 완료합니다.
              </p>
            </div>

            <div
              className="luxury-glass-card beam-border-subtle rounded-2xl p-7 sm:p-8"
              style={{ "--beam-delay": "-6s" } as React.CSSProperties}
            >
              <h3 className="text-lg font-bold text-white">
                고객별 누적 추출 이력 계속 관리
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300/90">
                첫 의뢰 때 등록한 이메일·전화번호로 다시 접수하면 지난 주문 내역과{" "}
                <strong className="text-emerald-300">누적 금 추출량(g)</strong>을
                바로 볼 수 있습니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          Section 3. 작업 가능 품목 & 입고 기준 (Gatekeeping Section)
      ===================================================================== */}
      <section className="border-b border-white/10 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-extrabold tracking-wider text-cyan-400 uppercase">
              GATEKEEPING & MATERIAL POLICY
            </span>
            <h2 className="mt-2 text-2xl font-black text-white sm:text-3xl">
              작업 가능 품목 및 입고 기준 안내
            </h2>
            <p className="mt-3 rounded-2xl border border-white/10 bg-[#0E1015] px-4 py-3 text-sm text-zinc-300">
              이온랩은 공정 효율과 빠른 정산을 위해{" "}
              <strong className="font-bold text-[#E8C96D]">
                바로 약품을 넣을 수 있는 탈거·분리 모재
              </strong>
              만 받습니다.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Track 1 */}
            <div
              className="luxury-card beam-border-subtle group flex flex-col justify-between overflow-hidden rounded-3xl"
              style={{ "--beam-delay": "-1s" } as React.CSSProperties}
            >
              <div>
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-[#080A0E]">
                  <img
                    src="/images/track1-gold-pins.jpg"
                    alt="분리된 순수 금도금 핀 및 커넥터 단자 검사 트레이"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F13] via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-[#060709]/80 px-3 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span>Track 1 · 1일 공정 (오전 11시 접수분)</span>
                  </span>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-extrabold text-white">
                      금도금 모재 (Plating Base)
                    </h3>
                    <Layers className="h-5 w-5 shrink-0 text-[#E8C96D]" />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                    순수 금도금 핀, 커넥터 단자, 절단된 골드핑거(RAM 슬롯 등),
                    금도금 FPCB(플라스틱·철편 제거 상태)
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-zinc-400">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span className="text-zinc-200">
                        <strong>당일 오전 11시까지 입고·접수된 건</strong>에 한해
                        1일 안에 끝냅니다 (이후 접수분은 익일 완료)
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span>주석·납땜이 묻은 모재는 전처리 옵션으로 분리합니다</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 pb-6">
                <div className="luxury-panel flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>입고 적합 상태: 플라스틱 사출물을 떼고 도금 금속부만 남은 상태</span>
                </div>
              </div>
            </div>

            {/* Track 2 */}
            <div
              className="luxury-card beam-border-subtle group flex flex-col justify-between overflow-hidden rounded-3xl"
              style={{ "--beam-delay": "-4s" } as React.CSSProperties}
            >
              <div>
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-[#080A0E]">
                  <img
                    src="/images/track2-ic-bga.jpg"
                    alt="탈거된 IC 및 BGA 반도체 칩 패키지와 골드 패드"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F13] via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#060709]/80 px-3 py-1 text-xs font-semibold text-[#F2D98D] backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
                    <span>Track 2 · 2일 공정 (48시간 특수 정련)</span>
                  </span>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-extrabold text-white">
                      IC / BGA 칩 모재 (Chip Package)
                    </h3>
                    <Cpu className="h-5 w-5 shrink-0 text-[#E8C96D]" />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                    기판에서 떼어낸 순수 IC, BGA, QFP, 메모리 칩 단품(에폭시 해체와
                    실리카 미세 여과 48시간 공정)
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-zinc-400">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                      <span>
                        고온 탄화와 화학 공정으로 에폭시를 해체한 뒤 본딩 와이어를 회수합니다
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                      <span>실리카 슬러지는 여러 차례 감압 여과해 미세한 금 입자 손실을 줄입니다</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="px-6 pb-6">
                <div className="luxury-panel flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs text-[#F2D98D]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                  <span>입고 적합 상태: PCB 기판에서 열풍·기계로 탈거한 칩 단품</span>
                </div>
              </div>
            </div>

            {/* 입고 불가 */}
            <div
              className="luxury-card beam-border-subtle group flex flex-col justify-between overflow-hidden rounded-3xl border-rose-500/25"
              style={{ "--beam-delay": "-7s" } as React.CSSProperties}
            >
              <div>
                <div className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden border-b border-white/10 bg-[#080A0E]">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 50% 45%, rgba(244,63,94,0.16) 0%, rgba(12,10,14,0.92) 60%, #07080A 100%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
                      backgroundSize: "100% 100%, 28px 28px, 28px 28px",
                    }}
                  />
                  <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-rose-500/35 bg-[#0A0C10]/85 shadow-lg shadow-black/60 backdrop-blur-md">
                    <Ban className="h-7 w-7 text-rose-400" />
                  </div>
                  <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-[#060709]/80 px-3 py-1 text-xs font-semibold text-rose-300 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                    <span>입고 불가 (사전 해체 필요)</span>
                  </span>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-extrabold text-white">
                      미분류 통기판 · 비금속 혼입물
                    </h3>
                    <Ban className="h-5 w-5 shrink-0 text-rose-400" />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                    해체되지 않은 통기판(PCB), 플라스틱 하우징 뭉치, 알루미늄/구리선
                    똥칩
                  </p>
                  <div className="mt-4 rounded-2xl border border-rose-500/20 bg-rose-950/30 p-3.5 text-xs leading-relaxed text-rose-200">
                    ※ 작업 전에 <strong>무료 비전 AI 스캔</strong>으로 금 본딩 와이어
                    유무와 예상 품위를 먼저 확인해 드립니다.
                  </div>
                </div>
              </div>
              <div className="px-6 pb-6">
                <a
                  href="https://scan.techplay.blog"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    setAiScannerModalOpen(true);
                  }}
                  className="inline-flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-zinc-300 transition hover:border-[#D4AF37]/45 hover:text-[#F2D98D]"
                >
                  <span>무료 비전 AI 사전 판독 바로가기</span>
                  <ExternalLink className="h-4 w-4 text-zinc-400" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          Section 4. 투트랙(Two-Track) 표준 요금표 (99.9% 유료옵션 제거, 별도상담 안내)
      ===================================================================== */}
      <section
        id="pricing"
        aria-label="표준 정련 요금표"
        className="border-b border-white/10 bg-[#080A0E] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-extrabold tracking-wider text-[#E8C96D] uppercase">
              TRANSPARENT TWO-TRACK PRICING
            </span>
            <h2 className="mt-2 text-2xl font-black text-white sm:text-3xl">
              투트랙(Two-Track) 표준 정련 요금표
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              의뢰인이 100% 확인하고 납득할 수 있도록{" "}
              <span className="font-semibold text-zinc-200">
                [기본 기술료 + 일일 인건비 + 약품·폐수 실비]
              </span>{" "}
              원가 구성을 그대로 공개합니다.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Track 1 요금 카드 */}
            <div
              className="luxury-card beam-border rounded-3xl border-emerald-500/25 p-6 shadow-xl sm:p-8"
              style={{ "--beam-delay": "0s" } as React.CSSProperties}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-5">
                <div>
                  <span className="text-xs font-extrabold text-emerald-400">
                    TRACK 1 · GOLD PLATING
                  </span>
                  <h3 className="mt-1 text-2xl font-black text-white">
                    금도금 모재 (1일 완성)
                  </h3>
                </div>
                <span className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-extrabold text-emerald-300">
                  당일 오전 11시까지 접수분에 한함
                </span>
              </div>

              <div className="mt-6 space-y-4">
                <div className="rounded-2xl border border-white/10 bg-[#090B0F] p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-zinc-300">
                      기본 1kg (1,000g) 요금
                    </span>
                    <span className="text-2xl font-black text-[#E8C96D]">
                      130,000원
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    기술료 5만 + 1일 인건비 6만 + 약품·폐수 실비 2만
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-emerald-200">
                      추가 중량 (1kg 초과 ~ 5kg 구간 · g단위 비례)
                    </span>
                    <span className="text-xl font-black text-emerald-300">
                      +30,000원 / kg
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-emerald-300/80">
                    공임 할증 1만 + 실비 2만 (그램 단위로 정밀 비례 계산 →{" "}
                    <strong className="underline">
                      5kg 의뢰 시 kg당 5.0만원으로 대폭 하락!
                    </strong>
                    )
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#080A0E]/50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-zinc-300">
                      선택 전처리 옵션
                    </span>
                    <span className="text-sm font-bold text-[#F2D98D]">
                      +15,000원 / kg
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    납(주석 땜) 제거 공정 필요 시 선택 (g단위 비례 적용)
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#080A0E]/50 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#E8C96D]">
                    <Sparkles className="h-4 w-4" />
                    <span>고수율 연동 기준 (10g 이상 추출 시)</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                    <span className="rounded bg-[#0F1218] px-1.5 py-0.5 font-sans font-bold text-[#F2D98D]">
                      [기본 작업비]
                    </span>
                    와{" "}
                    <span className="rounded bg-[#0F1218] px-1.5 py-0.5 font-sans font-bold text-[#F2D98D]">
                      [추출 순금 가치의 10% + 약품 실비]
                    </span>{" "}
                    중 큰 금액(Max) 적용
                  </p>
                </div>
              </div>
            </div>

            {/* Track 2 요금 카드 */}
            <div
              className="luxury-card beam-border rounded-3xl border-[#D4AF37]/30 p-6 shadow-xl sm:p-8"
              style={{ "--beam-delay": "-3.5s" } as React.CSSProperties}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-5">
                <div>
                  <span className="text-xs font-extrabold text-cyan-400">
                    TRACK 2 · IC / BGA PACKAGE
                  </span>
                  <h3 className="mt-1 text-2xl font-black text-white">
                    IC / BGA 칩 모재 (2일 완성)
                  </h3>
                </div>
                <span className="rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-extrabold text-cyan-300">
                  48시간 정밀 공정
                </span>
              </div>

              <div className="mt-6 space-y-4">
                <div className="rounded-2xl border border-white/10 bg-[#090B0F] p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-zinc-300">
                      기본 1kg (1,000g) 요금
                    </span>
                    <span className="text-2xl font-black text-[#E8C96D]">
                      230,000원
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    특수기술료 7만 + 2일 인건비 12만 + 탄화·약품 실비 4만
                  </p>
                </div>

                <div className="rounded-2xl border border-cyan-500/30 bg-cyan-950/20 p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-cyan-200">
                      추가 중량 (1kg 초과 ~ 5kg 구간 · g단위 비례)
                    </span>
                    <span className="text-xl font-black text-cyan-300">
                      +60,000원 / kg
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-cyan-300/80">
                    미분쇄·다중여과 공임 3만 + 실비 3만 (그램 단위로 정밀 비례 계산
                    →{" "}
                    <strong className="underline">
                      5kg 의뢰 시 kg당 9.4만원으로 절감!
                    </strong>
                    )
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#080A0E]/50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-zinc-300">
                      선택 전처리 옵션
                    </span>
                    <span className="text-sm font-bold text-[#F2D98D]">
                      +25,000원 / kg
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    방열판(구리 히트스프레더 뚜껑) 부착 칩 해체 필요 시 선택
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#080A0E]/50 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#E8C96D]">
                    <Sparkles className="h-4 w-4" />
                    <span>고수율 연동 기준 (15g 이상 추출 시)</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                    <span className="rounded bg-[#0F1218] px-1.5 py-0.5 font-sans font-bold text-[#F2D98D]">
                      [기본 작업비]
                    </span>
                    와{" "}
                    <span className="rounded bg-[#0F1218] px-1.5 py-0.5 font-sans font-bold text-[#F2D98D]">
                      [추출 순금 가치의 12% + 약품 실비]
                    </span>{" "}
                    중 큰 금액(Max) 적용
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 99.9% 별도 상담 안내 배너 */}
          <div className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-5 py-3.5 text-center text-xs text-[#F2D98D] sm:text-sm">
            <Info className="h-4 w-4 shrink-0 text-[#E8C96D]" />
            <span>
              <strong>순도 안내:</strong> 모든 기본 공정은 비용 대비 회수 효율이
              좋은 <strong>1차 정련 골드 비드(순도 98.5% ~ 99.5%)</strong>로
              나옵니다. <strong>99.9% 초고순도 정제</strong>가 필요하시면 사전
              상담 후 별도로 진행합니다.
            </span>
          </div>
        </div>
      </section>

      {/* =====================================================================
          Section 5. 인터랙티브 견적 & 기대수익 시뮬레이터 (그램 단위 부드러운 슬라이더)
      ===================================================================== */}
      <section
        ref={simulatorRef}
        id="simulator"
        className="border-b border-white/10 py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-extrabold text-[#F2D98D]">
              <Zap className="h-3.5 w-3.5 text-[#E8C96D]" />
              <span>GRAM-PRECISION PROFIT SIMULATOR</span>
            </span>
            <h2 className="mt-3 text-2xl font-black text-white sm:text-3xl">
              인터랙티브 견적 & 기대수익 시뮬레이터
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              모재 중량은 <strong>그램(g) 단위</strong>로, 예상 금 추출량은{" "}
              <strong>0.1g 단위</strong>로 움직여 작업 비용과 예상 순수익을 바로
              계산해 보세요.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* 좌측 컨트롤 패널 */}
            <div
              className="luxury-card beam-border space-y-6 rounded-3xl p-5 shadow-2xl sm:p-8 lg:col-span-7"
              style={{ "--beam-delay": "-1s" } as React.CSSProperties}
            >
              {/* 1. 트랙 선택 */}
              <div>
                <label className="block text-xs font-extrabold tracking-wider text-zinc-400 uppercase">
                  1. 정련 트랙 선택
                </label>
                <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleTrackSwitch("plating")}
                    className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
                      simTrack === "plating"
                        ? "border-[#D4AF37] bg-[#D4AF37]/15 text-white shadow-lg shadow-amber-500/10"
                        : "border-white/10 bg-[#090B0F] text-zinc-400 hover:border-white/15"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-extrabold">
                        금도금 모재 (1일 완성)
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#F2D98D]/90">
                        오전 11시까지 접수분 당일 완성
                      </div>
                      <div className="mt-0.5 text-xs opacity-80">
                        기본 13만 / 추가 +3만/kg
                      </div>
                    </div>
                    <Layers
                      className={`h-5 w-5 shrink-0 ${
                        simTrack === "plating"
                          ? "text-[#E8C96D]"
                          : "text-zinc-500"
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTrackSwitch("ic")}
                    className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
                      simTrack === "ic"
                        ? "border-cyan-400 bg-cyan-500/15 text-white shadow-lg shadow-cyan-500/10"
                        : "border-white/10 bg-[#090B0F] text-zinc-400 hover:border-white/15"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-extrabold">
                        IC/BGA 칩 모재 (2일 완성)
                      </div>
                      <div className="mt-0.5 text-[11px] text-cyan-300/90">
                        에폭시 해체·다중여과 48시간
                      </div>
                      <div className="mt-0.5 text-xs opacity-80">
                        기본 23만 / 추가 +6만/kg
                      </div>
                    </div>
                    <Cpu
                      className={`h-5 w-5 shrink-0 ${
                        simTrack === "ic" ? "text-cyan-400" : "text-zinc-500"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* 2. 의뢰 중량 슬라이더 (1,000g ~ 5,000g, 1g 단위 부드러운 슬라이드) */}
              <div className="rounded-2xl border border-white/10 bg-[#090B0F] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="text-xs font-extrabold tracking-wider text-zinc-300 uppercase">
                      2. 의뢰 중량 (그램 단위 부드러운 정밀 조절)
                    </label>
                    <p className="text-[11px] text-zinc-400">
                      1,000g(1.00kg) ~ 5,000g(5.00kg) · 1g 단위 연속 슬라이드
                    </p>
                  </div>

                  {/* 직접 그램 입력 + 현재 kg/g 배지 */}
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <input
                        type="number"
                        min={1000}
                        max={5000}
                        step={10}
                        value={simWeightGrams}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (!Number.isNaN(v)) {
                            setSimWeightGrams(
                              Math.max(1000, Math.min(5000, Math.round(v)))
                            );
                          }
                        }}
                        className="w-28 rounded-xl border border-[#D4AF37]/40 bg-[#0F1218] px-3 py-1.5 pr-7 text-right font-mono text-sm font-black text-[#F2D98D] focus:border-[#D4AF37] focus:outline-none"
                      />
                      <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs font-bold text-[#E8C96D]">
                        g
                      </span>
                    </div>
                    <span className="rounded-xl bg-[#D4AF37]/15 px-3 py-1.5 font-mono text-sm font-black text-[#F2D98D]">
                      {(simWeightGrams / 1000).toFixed(2)} kg
                    </span>
                  </div>
                </div>

                {/* 부드러운 커스텀 슬라이더 */}
                <div className="mt-4 px-1">
                  <input
                    type="range"
                    min={1000}
                    max={5000}
                    step={1}
                    value={simWeightGrams}
                    onChange={(e) => setSimWeightGrams(Number(e.target.value))}
                    style={{
                      background: `linear-gradient(to right, #f59e0b 0%, #fbbf24 ${weightProgressPct}%, #1e293b ${weightProgressPct}%, #1e293b 100%)`,
                    }}
                    className="smooth-slider w-full cursor-pointer"
                  />
                </div>

                {/* 빠른 프리셋 및 미세 조절 버튼 (모바일 터치 최적화) */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {[1000, 2000, 3000, 4000, 5000].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setSimWeightGrams(g)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          simWeightGrams === g
                            ? "luxury-gold-btn"
                            : "border border-white/10 bg-[#0F1218] text-zinc-400 hover:text-white"
                        }`}
                      >
                        {g / 1000}kg
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1">
                    {[-100, -10, 10, 100].map((delta) => (
                      <button
                        key={delta}
                        type="button"
                        onClick={() =>
                          setSimWeightGrams((prev) =>
                            Math.max(1000, Math.min(5000, prev + delta))
                          )
                        }
                        className="rounded-lg border border-white/15 bg-[#0F1218] px-2 py-1 font-mono text-[11px] font-bold text-zinc-300 transition hover:border-[#D4AF37] hover:text-[#F2D98D]"
                      >
                        {delta > 0 ? `+${delta}g` : `${delta}g`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. 전처리 옵션 체크박스 */}
              <div>
                <label className="block text-xs font-extrabold tracking-wider text-zinc-400 uppercase">
                  3. 선택 전처리 옵션
                </label>
                <label
                  className={`mt-2 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                    simNeedsPreprocess
                      ? "border-[#D4AF37] bg-[#D4AF37]/15"
                      : "border-white/10 bg-[#090B0F] hover:border-[#D4AF37]/40"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={simNeedsPreprocess}
                    onChange={(e) => setSimNeedsPreprocess(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-white/15 bg-[#0F1218] text-amber-500 focus:ring-amber-500"
                  />
                  <div className="text-xs">
                    <div className="font-bold text-slate-100">
                      {simTrack === "plating"
                        ? "주석/납(땜) 제거 전처리 필요 (+15,000원/kg · g단위 비례)"
                        : "방열판(구리 뚜껑) 제거 필요 (+25,000원/kg · g단위 비례)"}
                    </div>
                    <div className="mt-0.5 text-zinc-400">
                      불순물 사전 화학 분리 공정 (순수 탈거 모재는 체크 해제)
                    </div>
                  </div>
                </label>
              </div>

              {/* 4. 예상 금 추출량 슬라이더 (1.0g ~ 30.0g, 0.1g 단위 부드러운 스크롤) */}
              <div className="rounded-2xl border border-white/10 bg-[#090B0F] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="text-xs font-extrabold tracking-wider text-zinc-300 uppercase">
                      4. 예상 금 추출량 (0.1g 단위 부드러운 스크롤)
                    </label>
                    <p className="text-[11px] text-zinc-400">
                      1.0g ~ 30.0g · 드래그 또는 미세 버튼으로 정밀 시뮬레이션
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <input
                        type="number"
                        min={1}
                        max={30}
                        step={0.1}
                        value={simExpectedGold}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (!Number.isNaN(v)) {
                            setSimExpectedGold(
                              Math.max(
                                1,
                                Math.min(30, Number(v.toFixed(1)))
                              )
                            );
                          }
                        }}
                        className="w-24 rounded-xl border border-emerald-500/40 bg-[#0F1218] px-3 py-1.5 pr-7 text-right font-mono text-sm font-black text-emerald-300 focus:border-emerald-400 focus:outline-none"
                      />
                      <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs font-bold text-emerald-400">
                        g
                      </span>
                    </div>
                  </div>
                </div>

                {/* 부드러운 에메랄드 커스텀 슬라이더 */}
                <div className="mt-4 px-1">
                  <input
                    type="range"
                    min={1}
                    max={30}
                    step={0.1}
                    value={simExpectedGold}
                    onChange={(e) =>
                      setSimExpectedGold(Number(Number(e.target.value).toFixed(1)))
                    }
                    style={{
                      background: `linear-gradient(to right, #10b981 0%, #34d399 ${goldProgressPct}%, #1e293b ${goldProgressPct}%, #1e293b 100%)`,
                    }}
                    className="smooth-slider emerald-slider w-full cursor-pointer"
                  />
                </div>

                {/* 빠른 프리셋 및 0.1g 미세 조절 버튼 */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {[3, 5, 10, 15, 20, 25].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setSimExpectedGold(val)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          simExpectedGold === val
                            ? "bg-emerald-400 text-slate-950"
                            : "border border-white/10 bg-[#0F1218] text-zinc-400 hover:text-white"
                        }`}
                      >
                        {val}g
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1">
                    {[-1, -0.1, 0.1, 1].map((delta) => (
                      <button
                        key={delta}
                        type="button"
                        onClick={() =>
                          setSimExpectedGold((prev) =>
                            Math.max(
                              1,
                              Math.min(30, Number((prev + delta).toFixed(1)))
                            )
                          )
                        }
                        className="rounded-lg border border-white/15 bg-[#0F1218] px-2 py-1 font-mono text-[11px] font-bold text-zinc-300 transition hover:border-emerald-400 hover:text-emerald-300"
                      >
                        {delta > 0 ? `+${delta}g` : `${delta}g`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex items-start gap-1.5 rounded-xl bg-[#0E1015] p-2.5 text-xs text-zinc-400">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                  <span>
                    참고 가이드: 절단 골드핑거 1kg당 약 <strong>2~4g</strong>,
                    고품위 도금핀/BGA 칩 1kg당 약 <strong>3~10g+</strong> 추출
                  </span>
                </div>
              </div>

              {/* 5. 금 시세 입력값 (KRX 연동 + 수정 가능) */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-extrabold tracking-wider text-zinc-400 uppercase">
                    5. 적용 금 시세 (1g 기준 · KRX 실시간 연동 / 직접 수정 가능)
                  </label>
                  <button
                    type="button"
                    onClick={fetchLiveGoldPrice}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#E8C96D] hover:underline"
                  >
                    <RefreshCw className="h-3 w-3" />
                    KRX 시세 다시 불러오기
                  </button>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="relative flex-1">
                    <input
                      type="number"
                      min={50000}
                      max={500000}
                      step={100}
                      value={simGoldPrice}
                      onChange={(e) =>
                        setSimGoldPrice(Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-full rounded-2xl border border-white/15 bg-[#080A0E] px-4 py-3 text-sm font-bold text-[#F2D98D] focus:border-[#D4AF37] focus:outline-none"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs text-zinc-400">
                      원 / g
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 우측 실시간 계산 결과 */}
            <div
              className="luxury-card beam-border flex flex-col justify-between rounded-3xl border-[#D4AF37]/35 p-6 shadow-2xl sm:p-8 lg:col-span-5"
              style={{ "--beam-delay": "-4.5s" } as React.CSSProperties}
            >
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-xs font-extrabold text-[#E8C96D] uppercase">
                      ESTIMATED STATEMENT
                    </span>
                    <h3 className="text-lg font-black text-white">
                      실시간 정산 시뮬레이션 결과
                    </h3>
                  </div>
                  {simResult.isRatioApplied ? (
                    <span className="rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3 py-1 text-xs font-extrabold text-[#F2D98D]">
                      고수율 비율제 적용
                    </span>
                  ) : (
                    <span className="rounded-full border border-white/15 bg-slate-800 px-3 py-1 text-xs font-semibold text-zinc-300">
                      기본 정액제 적용
                    </span>
                  )}
                </div>

                {/* 산출 내역 */}
                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between text-zinc-300">
                    <span>선택 트랙</span>
                    <span className="font-bold text-white">
                      {simResult.trackName}
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-300">
                    <span>정밀 의뢰 중량</span>
                    <span className="font-mono font-bold text-[#F2D98D]">
                      {simResult.weight.toFixed(2)} kg (
                      {simResult.weightGrams.toLocaleString()} g)
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-300">
                    <span>정련 순도 기준</span>
                    <span className="text-xs font-semibold text-emerald-300">
                      표준 1차 정련 (98.5~99.5%)
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>기본 작업비 (A · g비례)</span>
                    <span>₩{formatKRW(simResult.baseCostA)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>전처리 비용 (B · g비례)</span>
                    <span>₩{formatKRW(simResult.preprocessCostB)}</span>
                  </div>

                  {simResult.isHighYieldThresholdMet && (
                    <div className="rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/[0.06] p-3 text-xs text-[#F2D98D]">
                      • 고수율 구간({simResult.highYieldThresholdGrams}g 초과)
                      비율 산정액: ₩{formatKRW(simResult.ratioBasedCost)} (금
                      가치 {simResult.highYieldRatePercent}% + 약품실비 ₩
                      {formatKRW(simResult.chemicalCostC)} + 전처리 합산)
                    </div>
                  )}

                  <div className="border-t border-white/10 pt-3">
                    <div className="flex items-baseline justify-between">
                      <span className="font-bold text-zinc-200">
                        추출 금 총 가치 (V · {simResult.expectedGold.toFixed(1)}
                        g)
                      </span>
                      <span className="text-base font-extrabold text-white">
                        ₩{formatKRW(simResult.totalGoldValueV)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between">
                    <span className="font-bold text-zinc-200">
                      최종 청구 작업비 (수수료)
                    </span>
                    <span className="text-lg font-extrabold text-rose-400">
                      - ₩{formatKRW(simResult.finalWorkFee)}
                    </span>
                  </div>
                </div>

                {/* 의뢰인 최종 순수익 박스 */}
                <div className="mt-6 rounded-2xl border border-[#D4AF37]/40 bg-[#080A0E]/90 p-5 shadow-inner">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#F2D98D]">
                      의뢰인 최종 예상 수령액 (추출 전 가상 시뮬레이션)
                    </span>
                    <span className="rounded bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#F2D98D]">
                      추출 당일 시세로 최종 확정
                    </span>
                  </div>
                  <div
                    className={`mt-1.5 text-2xl font-black sm:text-3xl ${
                      simResult.netClientProfit >= 0
                        ? "text-emerald-400"
                        : "text-rose-400"
                    }`}
                  >
                    ₩{formatKRW(simResult.netClientProfit)}
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-400">
                    실물 순금 비드({simResult.expectedGold.toFixed(1)}g) 택배/방문 수령 또는 정련소 당일 매입가 기준 현금 계좌 정산 선택 가능
                  </p>
                  <p className="mt-1 text-[11px] text-[#F2D98D]/90 leading-relaxed">
                    ※ 현금 정산 시 실제 정산 송금액은 STEP 03 공정 완료일의 [정련소 순금비드 당일 매입 시세(KRX 공인 기준가의 97.5%)] 및 실제 추출 순금량으로 최종 확정 산출됩니다. (※ STEP 01에서 선입금하신 작업비는 이중 차감하지 않고 금 매입대금 전액을 송금해 드립니다.)
                  </p>
                </div>

                {simResult.netClientProfit < 0 && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-500/40 bg-rose-950/40 p-3.5 text-xs leading-relaxed text-rose-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <div>
                      <strong>
                        예상 수율 미달: 작업 시 손해가 발생할 수 있으니 무료 AI
                        사전 스캔을 먼저 권장합니다.
                      </strong>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={applySimToOrderForm}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl luxury-gold-btn px-5 py-4 text-sm font-black  shadow-lg shadow-amber-500/20 transition "
              >
                <span>
                  이 조건({(simWeightGrams / 1000).toFixed(2)}kg)으로 바로 작업
                  접수하기
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          Section 6. 4단계 투명 공정 & 정산 프로세스
      ===================================================================== */}
      <section className="border-b border-white/10 bg-[#07090C] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-bold tracking-widest text-[#E8C96D] uppercase">
              TRANSPARENT 4-STEP PROCESS
            </span>
            <h2 className="mt-2 text-2xl font-black text-white sm:text-3xl">
              4단계 투명 공정 & 고객 누적 추출 관리
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              첫 의뢰 때 등록하신 이메일과 전화번호로{" "}
              <strong className="text-zinc-200">주문 이력과 누적 금 추출량(g)</strong>이 계속 쌓입니다.
            </p>
          </div>

          {/* 키 비주얼 B: 정밀 습식 정련 랩 유리 반응조 시네마틱 배너 */}
          <div className="luxury-card beam-border relative mt-10 overflow-hidden rounded-3xl">
            <div className="relative h-64 w-full sm:h-80 lg:h-96">
              <img
                src="/images/lab-wet-refining.jpg"
                alt="이온랩 정밀 습식 정련 보로실리케이트 유리 반응조"
                className="h-full w-full object-cover object-[72%_center]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#060709]/95 via-[#060709]/65 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-end p-6 sm:justify-center sm:p-10 lg:max-w-xl">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#060709]/75 px-3 py-1 text-xs font-semibold text-[#F2D98D] backdrop-blur-md">
                  <FlaskConical className="h-3.5 w-3.5 text-[#D4AF37]" />
                  <span>1-Client 1-Batch Precision Lab</span>
                </span>
                <h3 className="mt-3 text-xl font-extrabold text-white sm:text-3xl">
                  의뢰인 한 분만의 독립 반응조에서
                  <br />
                  전 과정을 기록합니다.
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                  입고 계량부터 습식 침출·환원, 골드 비드 용융 계측까지 4단계
                  현장 사진과 영상을 전용 조회 화면에서 실시간으로 확인하세요.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div
              className="luxury-card beam-border-subtle rounded-3xl p-6"
              style={{ "--beam-delay": "0s" } as React.CSSProperties}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-cyan-500/15 px-2.5 py-1 text-xs font-extrabold text-cyan-300">
                  STEP 01
                </span>
                <Camera className="h-5 w-5 text-cyan-400" />
              </div>
              <h3 className="mt-4 text-base font-extrabold text-white">
                입금 확인 & 모재 실측 계량
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                온라인 접수와 작업비 입금 확인이 끝나면 택배·방문 입고된 모재를
                전자저울로 실측(g)합니다. 현장 사진·영상을 등록하면 1단계가
                끝납니다.
              </p>
            </div>

            <div
              className="luxury-card beam-border-subtle rounded-3xl p-6"
              style={{ "--beam-delay": "-2s" } as React.CSSProperties}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-[#D4AF37]/15 px-2.5 py-1 text-xs font-extrabold text-[#F2D98D]">
                  STEP 02
                </span>
                <FlaskConical className="h-5 w-5 text-[#E8C96D]" />
              </div>
              <h3 className="mt-4 text-base font-extrabold text-white">
                단독 배치(Batch) 습식 정련
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                1인 1배치 독립 반응조로 작업해 다른 의뢰인의 물량과 섞일 일이
                없습니다.
              </p>
            </div>

            <div
              className="luxury-card beam-border-subtle rounded-3xl p-6"
              style={{ "--beam-delay": "-4s" } as React.CSSProperties}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-[#D4AF37]/15 px-2.5 py-1 text-xs font-extrabold text-[#F2D98D]">
                  STEP 03
                </span>
                <Flame className="h-5 w-5 text-[#E8C96D]" />
              </div>
              <h3 className="mt-4 text-base font-extrabold text-white">
                순금 비드(Gold Button) 추출
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                1차 환원(98.5~99.5%) 뒤 고온으로 녹여 골드 비드를 만들고, 0.01g
                단위 확정 추출량을 고객 계정에 기록합니다.
              </p>
            </div>

            <div
              className="luxury-card beam-border-subtle rounded-3xl p-6"
              style={{ "--beam-delay": "-6s" } as React.CSSProperties}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                  STEP 04
                </span>
                <Coins className="h-5 w-5 text-emerald-400" />
              </div>
              <h3 className="mt-4 text-base font-extrabold text-white">
                의뢰인 맞춤 정산
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                추출된{" "}
                <strong className="text-[#F2D98D]">[순금 실물 택배 발송]</strong>{" "}
                과{" "}
                <strong className="text-emerald-300">
                  [당일 시세 현금 정산]
                </strong>{" "}
                중 원하시는 방식을 고르실 수 있습니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          Section 7. 온라인 작업 접수 & 고객 자동 인식 폼
      ===================================================================== */}
      <section
        ref={orderFormRef}
        id="order-form"
        className="border-b border-white/10 py-14 sm:py-20"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-extrabold text-emerald-300">
              <FileText className="h-3.5 w-3.5 text-emerald-400" />
              <span>ONLINE WORK ORDER & CUSTOMER TRACKING</span>
            </span>
            <h2 className="mt-3 text-2xl font-black text-white sm:text-3xl">
              온라인 위탁 정련 작업 접수
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              처음 의뢰하시면 이메일과 전화번호로 계정이 자동으로 만들어집니다.
              다시 찾아오신 고객님은 기존 비밀번호로 전체 주문 내역과 누적 금
              추출량을 함께 보실 수 있습니다.
            </p>
          </div>

          <form
            onSubmit={handleOrderSubmit}
            className="luxury-card beam-border mt-10 space-y-6 rounded-3xl p-5 shadow-2xl sm:p-8"
          >
            {/* 1. 의뢰인 기본 정보 (이메일 + 연락처 + 성함) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-[#F2D98D]">
                  이메일 (고객 식별 · 비밀번호 수신){" "}
                  <span className="text-rose-400">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#E8C96D]" />
                  <input
                    type="email"
                    placeholder="예: client@example.com"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    className="w-full rounded-2xl border border-[#D4AF37]/40 bg-[#080A0E] py-3 pr-4 pl-10 text-sm text-white placeholder-slate-500 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300">
                  연락처 (휴대폰 번호) <span className="text-rose-400">*</span>
                  {phoneOtpEnabled && phoneVerified && (
                    <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      인증 완료
                    </span>
                  )}
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="relative flex-1">
                    <Phone className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="tel"
                      placeholder="예: 010-1234-5678"
                      value={clientPhone}
                      onChange={(e) => {
                        setClientPhone(e.target.value);
                        if (phoneVerified || otpSent || phoneVerifyToken) {
                          setPhoneVerified(false);
                          setPhoneVerifyToken("");
                          setOtpSent(false);
                          setOtpCode("");
                          setOtpFeedback(null);
                        }
                      }}
                      className="w-full rounded-2xl border border-white/15 bg-[#080A0E] py-3 pr-4 pl-10 text-sm text-white placeholder-slate-500 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  {phoneOtpEnabled && (
                    <button
                      type="button"
                      disabled={otpSending || otpCooldown > 0 || phoneVerified}
                      onClick={handleSendPhoneOtp}
                      className="shrink-0 whitespace-nowrap rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-3 text-xs font-semibold text-[#F2D98D] transition hover:bg-[#D4AF37]/20 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {phoneVerified
                        ? "인증됨"
                        : otpSending
                          ? "발송중..."
                          : otpCooldown > 0
                            ? `재발송 (${otpCooldown}s)`
                            : otpSent
                              ? "재발송"
                              : "인증번호 발송"}
                    </button>
                  )}
                </div>

                {phoneOtpEnabled && otpSent && !phoneVerified && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="인증번호 6자리 입력"
                        value={otpCode}
                        onChange={(e) =>
                          setOtpCode(e.target.value.replace(/[^0-9]/g, ""))
                        }
                        className="w-full rounded-xl border border-[#D4AF37]/40 bg-[#080A0E] px-3 py-2 font-mono text-sm tracking-widest text-white placeholder:font-sans placeholder:tracking-normal placeholder-slate-500 focus:border-[#D4AF37] focus:outline-none"
                      />
                      {otpExpiresIn > 0 && (
                        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 font-mono text-xs text-[#E8C96D]">
                          {Math.floor(otpExpiresIn / 60)}:
                          {String(otpExpiresIn % 60).padStart(2, "0")}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={otpConfirming || otpCode.length !== 6}
                      onClick={handleConfirmPhoneOtp}
                      className="luxury-gold-btn shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-extrabold disabled:opacity-50"
                    >
                      {otpConfirming ? "확인중..." : "인증 확인"}
                    </button>
                  </div>
                )}

                {phoneOtpEnabled && otpFeedback && (
                  <p
                    className={`mt-1.5 text-xs ${
                      otpFeedback.type === "success"
                        ? "text-emerald-300"
                        : otpFeedback.type === "error"
                          ? "text-rose-300"
                          : "text-[#F2D98D]"
                    }`}
                  >
                    {otpFeedback.text}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300">
                  의뢰인 성함 / 업체명 <span className="text-rose-400">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Building2 className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    placeholder="예: 홍길동 / 대성메탈"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full rounded-2xl border border-white/15 bg-[#080A0E] py-3 pr-4 pl-10 text-sm text-white placeholder-slate-500 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 재방문 고객 자동 인식 알림 카드 */}
            {returningInfo?.isReturningCustomer && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 shrink-0 text-emerald-400" />
                  <span>
                    <strong>
                      반갑습니다, {returningInfo.lastClientName || clientName}
                      님!
                    </strong>{" "}
                    기존 <strong>{returningInfo.orderCount}회 의뢰 이력</strong>이
                    확인되었습니다. (기존 비밀번호가 그대로 유지됩니다)
                  </span>
                </div>
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 font-extrabold text-emerald-300">
                  누적 금 추출량: {returningInfo.totalGoldGrams}g (확정{" "}
                  {returningInfo.confirmedGoldGrams}g)
                </span>
              </div>
            )}

            {/* 2. 모재 종류 / 정밀 중량(g) / 전처리 */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-zinc-300">
                  모재 종류 선택
                </label>
                <select
                  value={formTrack}
                  onChange={(e) => {
                    const next = e.target.value as TrackType;
                    setFormTrack(next);
                    setFormPreprocess("none");
                  }}
                  className="mt-1.5 w-full rounded-2xl border border-white/15 bg-[#080A0E] px-3.5 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                >
                  <option value="plating">
                    Track 1. 금도금 모재 (1일 · 오전 11시 접수분)
                  </option>
                  <option value="ic">Track 2. IC / BGA 칩 모재 (2일)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F2D98D]">
                  예상 의뢰 중량 (1,000g ~ 5,000g)
                </label>
                <div className="relative mt-1.5">
                  <input
                    type="number"
                    min={1000}
                    max={5000}
                    step={10}
                    value={formWeightGrams}
                    onChange={(e) =>
                      setFormWeightGrams(
                        Math.max(
                          1000,
                          Math.min(5000, Number(e.target.value) || 1000)
                        )
                      )
                    }
                    className="w-full rounded-2xl border border-[#D4AF37]/40 bg-[#080A0E] py-3 pr-24 pl-4 font-mono text-sm font-bold text-[#F2D98D] focus:border-[#D4AF37] focus:outline-none"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-bold text-zinc-400">
                    g ({(formWeightGrams / 1000).toFixed(2)}kg)
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300">
                  전처리 여부
                </label>
                <select
                  value={formPreprocess}
                  onChange={(e) =>
                    setFormPreprocess(e.target.value as PreprocessOption)
                  }
                  className="mt-1.5 w-full rounded-2xl border border-white/15 bg-[#080A0E] px-3.5 py-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                >
                  <option value="none">없음 (순수 탈거 모재)</option>
                  {formTrack === "plating" ? (
                    <option value="solder_removal">
                      납땜 제거 (+15,000원/kg)
                    </option>
                  ) : (
                    <option value="heatspreader_removal">
                      방열판 제거 (+25,000원/kg)
                    </option>
                  )}
                </select>
              </div>
            </div>

            {/* 3. 희망 정산 방식 */}
            <div>
              <label className="block text-xs font-bold text-zinc-300">
                희망 정산 방식 (추출 완료 후 변경 가능)
              </label>
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${
                    settlementType === "physical_gold"
                      ? "border-[#D4AF37] bg-[#D4AF37]/15 text-white"
                      : "border-white/10 bg-[#090B0F] text-zinc-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="settlementType"
                    value="physical_gold"
                    checked={settlementType === "physical_gold"}
                    onChange={() => setSettlementType("physical_gold")}
                    className="h-4 w-4 text-amber-500 focus:ring-amber-500"
                  />
                  <div>
                    <div className="text-sm font-bold">
                      순금 실물 (Gold Button) 수령
                    </div>
                    <div className="text-xs opacity-80">
                      작업비 결제 후 추출된 순금 비드 전량 안심 택배/방문 수령
                    </div>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${
                    settlementType === "cash_transfer"
                      ? "border-emerald-400 bg-emerald-500/15 text-white"
                      : "border-white/10 bg-[#090B0F] text-zinc-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="settlementType"
                    value="cash_transfer"
                    checked={settlementType === "cash_transfer"}
                    onChange={() => setSettlementType("cash_transfer")}
                    className="h-4 w-4 text-emerald-500 focus:ring-emerald-500"
                  />
                  <div>
                    <div className="text-sm font-bold">
                      종로 당일 시세 현금 정산 (즉시 입금)
                    </div>
                    <div className="text-xs opacity-80">
                      추출 순금 가치에서 작업비 차감 후 의뢰인 계좌 즉시 송금
                    </div>
                  </div>
                </label>
              </div>

              {/* =============================================================
                  [3-A] 순금 실물 수령 선택 시: 택배 수령(카카오 우편번호 API) 또는 방문 수령
              ============================================================= */}
              {settlementType === "physical_gold" && (
                <div className="mt-4 rounded-2xl border border-[#D4AF37]/30 bg-[#080A0E]/85 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#F2D98D]">
                      <Package className="h-4 w-4 text-[#E8C96D]" />
                      <span>순금 비드(Gold Button) 수령 방법 및 주소지 입력</span>
                    </span>
                    <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#F2D98D]">
                      카카오 우편번호 서비스 연동
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <label
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-xs font-bold transition ${
                        deliveryMethod === "courier"
                          ? "border-[#D4AF37] bg-[#D4AF37]/15 text-white"
                          : "border-white/10 bg-[#0D0F14] text-zinc-400"
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliveryMethod"
                        checked={deliveryMethod === "courier"}
                        onChange={() => setDeliveryMethod("courier")}
                        className="h-3.5 w-3.5 text-amber-500"
                      />
                      <Truck className="h-4 w-4 shrink-0 text-[#E8C96D]" />
                      <span>
                        우체국 안심소포(보험등기) 택배로 수령 (주소 입력)
                      </span>
                    </label>

                    <label
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-xs font-bold transition ${
                        deliveryMethod === "visit"
                          ? "border-[#D4AF37] bg-[#D4AF37]/15 text-white"
                          : "border-white/10 bg-[#0D0F14] text-zinc-400"
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliveryMethod"
                        checked={deliveryMethod === "visit"}
                        onChange={() => setDeliveryMethod("visit")}
                        className="h-3.5 w-3.5 text-amber-500"
                      />
                      <Building2 className="h-4 w-4 shrink-0 text-[#E8C96D]" />
                      <span>
                        평택 정련실 직접 방문 수령 (고덕면 도시지원1길 116)
                      </span>
                    </label>
                  </div>

                  {deliveryMethod === "courier" ? (
                    <div className="mt-4 space-y-3">
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          readOnly
                          value={zonecode}
                          placeholder="우편번호 (5자리)"
                          onClick={handleOpenKakaoPostcode}
                          className="w-full cursor-pointer rounded-xl border border-white/15 bg-[#0F1218] px-3.5 py-2.5 font-mono text-sm font-bold text-[#F2D98D] placeholder:font-sans placeholder:font-normal placeholder:text-zinc-500 focus:outline-none sm:w-44"
                        />
                        <button
                          type="button"
                          onClick={handleOpenKakaoPostcode}
                          className="luxury-gold-btn inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold"
                        >
                          <Search className="h-4 w-4" />
                          <span>우편번호 검색 (카카오 주소찾기)</span>
                        </button>
                      </div>

                      <input
                        type="text"
                        readOnly
                        value={roadAddress}
                        placeholder="우편번호 검색 시 도로명/지번 기본주소가 자동 입력됩니다"
                        onClick={handleOpenKakaoPostcode}
                        className="w-full cursor-pointer rounded-xl border border-white/15 bg-[#0F1218] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none"
                      />

                      <input
                        ref={detailAddressRef}
                        type="text"
                        value={detailAddress}
                        onChange={(e) => setDetailAddress(e.target.value)}
                        placeholder="상세주소 입력 (예: 208호, 동·호수·수령인 부서명 등) *"
                        className="w-full rounded-xl border border-white/15 bg-[#080A0E] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  ) : (
                    <p className="mt-3 rounded-xl border border-white/10 bg-[#0D0F14] px-3.5 py-2.5 text-xs text-zinc-300">
                      • 작업 완료 알림 수신 후 신분증을 지참하시어{" "}
                      <strong className="text-[#F2D98D]">
                        경기도 평택시 고덕면 도시지원1길 116, 208호 (평택
                        G1지식산업센터)
                      </strong>
                      로 방문해 주시면 현장에서 전자저울 재검수 후 순금 비드를
                      인계해 드립니다.
                    </p>
                  )}
                </div>
              )}

              {/* =============================================================
                  [3-B] 현금 정산 선택 시: 입금계좌 + 예금주 명의 일치 확인 + 법인 출금 세법/세금공제 확인
              ============================================================= */}
              {settlementType === "cash_transfer" && (
                <div className="mt-4 space-y-4 rounded-2xl border border-emerald-500/40 bg-[#080A0E]/90 p-4 sm:p-5">
                  {/* (1) 정산 계좌 입력 및 의뢰인 = 예금주 명의 일치 실시간 검증 */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                        <CreditCard className="h-4 w-4 text-emerald-400" />
                        <span>[필수 1] 현금 정산 입금계좌 및 예금주 본인 일치 확인</span>
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          isAccountHolderMatched
                            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                            : "border-rose-500/40 bg-rose-500/15 text-rose-300"
                        }`}
                      >
                        {isAccountHolderMatched ? (
                          <>
                            <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                            <span>{`의뢰인(${clientName.trim()}) = 예금주(${accountHolder.trim()}) 명의 일치`}</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="h-3 w-3 text-rose-400" />
                            <span>의뢰인 성함과 예금주 명의 일치 필수</span>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-400">
                          입금 은행 선택 <span className="text-rose-400">*</span>
                        </label>
                        <select
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-white/15 bg-[#0F1218] px-3 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                        >
                          {KOREAN_BANKS.map((bank) => (
                            <option key={bank} value={bank}>
                              {bank}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-zinc-400">
                          계좌번호 (&apos;-&apos; 포함 또는 숫자만){" "}
                          <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="text"
                          value={bankAccount}
                          onChange={(e) => setBankAccount(e.target.value)}
                          placeholder="예: 123-456-789012"
                          className="mt-1 w-full rounded-xl border border-white/15 bg-[#0F1218] px-3.5 py-2.5 font-mono text-sm text-white placeholder:font-sans placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-zinc-400">
                          예금주명 (의뢰인 성함/업체명과 동일){" "}
                          <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="text"
                          value={accountHolder}
                          onChange={(e) => {
                            setAccountHolderTouched(true);
                            setAccountHolder(e.target.value);
                          }}
                          placeholder="예: 홍길동 / 대성메탈"
                          className={`mt-1 w-full rounded-xl border bg-[#0F1218] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none ${
                            accountHolder.trim() && isAccountHolderMatched
                              ? "border-emerald-500/60"
                              : "border-rose-500/60"
                          }`}
                        />
                      </div>
                    </div>

                    {accountHolder.trim() && !isAccountHolderMatched && (
                      <div className="mt-2 flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs font-semibold text-rose-300">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                        <span>
                          입력하신 의뢰인 성함/업체명(
                          <strong>{clientName.trim() || "미입력"}</strong>)과
                          예금주명(<strong>{accountHolder.trim()}</strong>)이
                          다릅니다. 금융실명법 및 법인 출금 회계 규정상 타인 명의
                          계좌로는 송금이 불가합니다.
                        </span>
                      </div>
                    )}

                    <label className="mt-3 flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 bg-[#0D0F14] px-3.5 py-2.5 text-xs text-zinc-200">
                      <input
                        type="checkbox"
                        checked={agreedAccountMatch}
                        onChange={(e) =>
                          setAgreedAccountMatch(e.target.checked)
                        }
                        className="h-4 w-4 rounded border-white/15 bg-[#080A0E] text-emerald-500 focus:ring-emerald-500"
                      />
                      <span>
                        위 입금계좌는 <strong>의뢰인 본인(또는 동일 사업자)</strong>{" "}
                        명의 계좌가 맞으며, 명의 일치 여부를 확인하였습니다.
                      </span>
                    </label>
                  </div>

                  {/* (2) 법인 출금에 따른 세법 안내 및 세금공제 여부 선택·동의 */}
                  <div className="border-t border-white/10 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#F2D98D]">
                        <Scale className="h-4 w-4 text-[#E8C96D]" />
                        <span>[필수 2] (주)이온랩 법인 출금 세법 안내 및 세금공제 확인</span>
                      </span>
                      <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#F2D98D]">
                        소득세법 제127조 · 법인세법 지출증빙 준수
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                      현금 정산 대금은{" "}
                      <strong className="text-white">
                        주식회사 이온랩 법인 계좌에서 출금
                      </strong>
                      되므로, 세법상 적격 증빙 또는 원천징수 세액 공제 절차가
                      필수입니다. 의뢰인 유형에 맞는 정산 방식을 선택해 주세요.
                    </p>

                    <div className="mt-3 space-y-2.5">
                      {/* 옵션 1: 개인 3.3% 사업소득 원천징수 */}
                      <label
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-xs transition ${
                          taxOption === "personal_withholding_33"
                            ? "border-emerald-400 bg-emerald-500/15 text-white"
                            : "border-white/10 bg-[#0F1218]/60 text-zinc-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="taxOption"
                          checked={taxOption === "personal_withholding_33"}
                          onChange={() =>
                            setTaxOption("personal_withholding_33")
                          }
                          className="mt-0.5 h-4 w-4 text-emerald-500"
                        />
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1 font-bold">
                            <span>
                              ① 개인 의뢰인 (표준) — 사업소득 3.3% 원천징수 세액
                              공제 후 송금
                            </span>
                            <span className="rounded bg-[#D4AF37]/15 px-2 py-0.5 font-mono text-[11px] text-[#F2D98D]">
                              3.3% 공제 (소득세 3% + 지방소득세 0.3%)
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-zinc-300">
                            반복적 스크랩 수집·위탁 정산 시 소득세법 제127조에
                            따라 정산 수익금의 3.3%를 원천징수 공제하여 국세청에
                            신고·납부하고, 세후 차액을 즉시 송금합니다.
                          </p>
                        </div>
                      </label>

                      {/* 옵션 2: 비사업자 개인 일시적 소장 스크랩 매각 */}
                      <label
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-xs transition ${
                          taxOption === "personal_exempt_scrap"
                            ? "border-emerald-400 bg-emerald-500/15 text-white"
                            : "border-white/10 bg-[#0F1218]/60 text-zinc-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="taxOption"
                          checked={taxOption === "personal_exempt_scrap"}
                          onChange={() =>
                            setTaxOption("personal_exempt_scrap")
                          }
                          className="mt-0.5 h-4 w-4 text-emerald-500"
                        />
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1 font-bold">
                            <span>
                              ② 개인 비사업자 (일시적 보유 스크랩 처분) —
                              지출증빙(매입확인서·신분증) 확인 후 무공제 송금
                            </span>
                            <span className="rounded bg-cyan-500/20 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                              세액공제 0% (신분증·매입확인서 필수)
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-zinc-300">
                            영리 목적의 계속·반복성이 없는 일시적 개인 소장 부품
                            처분인 경우 과세대상에서 제외되나, 법인세법상
                            지출증빙(송금명세서 및 주민등록번호 기입 매입확인서)
                            제출에 동의하셔야 송금됩니다.
                          </p>
                        </div>
                      </label>

                      {/* 옵션 3: 개인/법인 사업자 세금계산서 */}
                      <label
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-xs transition ${
                          taxOption === "business_invoice"
                            ? "border-emerald-400 bg-emerald-500/15 text-white"
                            : "border-white/10 bg-[#0F1218]/60 text-zinc-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="taxOption"
                          checked={taxOption === "business_invoice"}
                          onChange={() => setTaxOption("business_invoice")}
                          className="mt-0.5 h-4 w-4 text-emerald-500"
                        />
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1 font-bold">
                            <span>
                              ③ 사업자 (개인/법인사업자) — 전자세금계산서 발행 및
                              매입자납부특례 정산
                            </span>
                            <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
                              원천징수 없음 (세금계산서 발행)
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-zinc-300">
                            사업자등록증 보유 업체로, 전자세금계산서 발행(또는
                            조세특례제한법 제106조의9 금 스크랩 매입자납부특례
                            전용계좌 정산) 방식으로 처리합니다.
                          </p>
                        </div>
                      </label>
                    </div>

                    {taxOption === "business_invoice" ? (
                      <div className="mt-3">
                        <label className="block text-[11px] font-bold text-[#F2D98D]">
                          사업자등록번호 입력{" "}
                          <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="text"
                          value={businessNumber}
                          onChange={(e) => setBusinessNumber(e.target.value)}
                          placeholder="예: 272-87-04029"
                          className="mt-1 w-full rounded-xl border border-amber-500/50 bg-[#0F1218] px-3.5 py-2.5 font-mono text-sm text-white placeholder:font-sans placeholder-slate-500 focus:border-[#D4AF37] focus:outline-none sm:w-72"
                        />
                      </div>
                    ) : (
                      <div className="mt-3 rounded-xl border border-cyan-500/30 bg-[#0E1015] p-3.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="inline-flex items-center gap-1.5 font-extrabold text-cyan-300">
                            <ShieldCheck className="h-4 w-4 text-cyan-400" />
                            <span>세무사 원천징수(지급명세서) 신고용 본인확인 안내</span>
                          </span>
                          <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-200">
                            소득세법 제164조 지급명세서 제출 의무
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-zinc-300">
                          법인에서 개인에게 3.3% 원천징수 후 송금(또는 비사업자
                          매입 지출증빙 처리)할 때, 담당 세무사가 국세청에
                          원천징수이행상황신고서 및 지급명세서를 제출하려면{" "}
                          <strong className="text-[#F2D98D]">
                            수령인의 주민등록번호(신분증 사본)
                          </strong>{" "}
                          확인이 필요합니다. 웹사이트에 주민번호 뒷자리를 직접
                          입력받지 않고, 아래 두 가지 안전한 방식 중 편하신 방법을
                          선택하실 수 있습니다.
                        </p>

                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
                          <div className="sm:col-span-4">
                            <label className="block text-[11px] font-bold text-zinc-300">
                              생년월일 6자리 (주민번호 앞자리)
                            </label>
                            <input
                              type="text"
                              maxLength={6}
                              value={residentBirthPrefix}
                              onChange={(e) =>
                                setResidentBirthPrefix(
                                  e.target.value.replace(/\D/g, "").slice(0, 6)
                                )
                              }
                              placeholder="예: 800101"
                              className="mt-1 w-full rounded-xl border border-white/15 bg-[#080A0E] px-3 py-2 font-mono text-sm font-bold text-cyan-300 placeholder:font-sans placeholder:font-normal placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-8">
                            <label className="block text-[11px] font-bold text-zinc-300">
                              세무 신고용 신분증 사본 제출 방식 선택
                            </label>
                            <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <label
                                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-[11px] font-bold transition ${
                                  idCardDeliveryMethod === "send_before_payout"
                                    ? "border-cyan-400 bg-cyan-500/15 text-white"
                                    : "border-white/10 bg-[#080A0E] text-zinc-400"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="idCardDeliveryMethod"
                                  checked={
                                    idCardDeliveryMethod ===
                                    "send_before_payout"
                                  }
                                  onChange={() => {
                                    setIdCardDeliveryMethod(
                                      "send_before_payout"
                                    );
                                    setIdCardFile(null);
                                  }}
                                  className="h-3.5 w-3.5 text-cyan-400"
                                />
                                <span>
                                  추출 완료 후 송금 직전 별도 제출 (문자/카톡)
                                </span>
                              </label>

                              <label
                                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-[11px] font-bold transition ${
                                  idCardDeliveryMethod === "upload_now"
                                    ? "border-cyan-400 bg-cyan-500/15 text-white"
                                    : "border-white/10 bg-[#080A0E] text-zinc-400"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="idCardDeliveryMethod"
                                  checked={idCardDeliveryMethod === "upload_now"}
                                  onChange={() =>
                                    setIdCardDeliveryMethod("upload_now")
                                  }
                                  className="h-3.5 w-3.5 text-cyan-400"
                                />
                                <span>
                                  지금 신분증 사본 보안 첨부 (빠른 송금)
                                </span>
                              </label>
                            </div>
                          </div>
                        </div>

                        {idCardDeliveryMethod === "upload_now" && (
                          <div className="mt-3 rounded-xl border border-dashed border-cyan-500/40 bg-[#080A0E]/90 p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-cyan-200">
                                <Lock className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                                <span>
                                  신분증 사본(주민등록증·운전면허증) 이미지 첨부
                                  — Cloudflare R2 보안 버킷에 암호화 저장되며 세무
                                  신고 외 용도로 절대 사용되지 않습니다.
                                </span>
                              </span>
                            </div>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const f = e.target.files?.[0] || null;
                                setIdCardFile(f);
                              }}
                              className="mt-2 block w-full text-xs text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-cyan-500/20 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-cyan-300 hover:file:bg-cyan-500/30"
                            />
                            {idCardFile && (
                              <div className="mt-1.5 flex items-center justify-between rounded-lg bg-cyan-500/15 px-2.5 py-1 text-[11px] text-cyan-200">
                                <span className="inline-flex items-center gap-1.5">
                                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
                                  <span>
                                    첨부됨: {idCardFile.name} (
                                    {(idCardFile.size / (1024 * 1024)).toFixed(2)}
                                    MB)
                                  </span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setIdCardFile(null)}
                                  className="font-bold text-rose-300 hover:text-rose-200"
                                >
                                  삭제
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* 실시간 원천징수 공제액 & 세후 실입금액 요약 박스 */}
                    <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 text-xs sm:grid-cols-3">
                      <div>
                        <span className="text-[11px] text-zinc-400">
                          세전 예상 금 매입가액 (KRX 97.5%)
                        </span>
                        <p className="mt-0.5 font-mono text-sm font-bold text-white">
                          ₩{formatKRW(formEstimate.cashGoldValue)}
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] text-zinc-400">
                          원천징수 공제 (예상 {formTaxBreakdown.withholdingRatePercent}%)
                        </span>
                        <p className="mt-0.5 font-mono text-sm font-bold text-[#F2D98D]">
                          -₩{formatKRW(formTaxBreakdown.withholdingTaxAmount)}
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] font-bold text-emerald-300">
                          세후 예상 실송금액
                        </span>
                        <p className="mt-0.5 font-mono text-base font-black text-emerald-400">
                          ₩{formatKRW(formTaxBreakdown.finalCashPayout)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 p-2.5 text-[11px] text-[#F2D98D] leading-relaxed">
                      <Scale className="mt-0.5 h-4 w-4 shrink-0 text-[#E8C96D]" />
                      <span>
                        <strong>정산 금액 확정 기준 및 매입시세 안내:</strong> 상기 정산 금액은 접수 시점의 모재 예상치 기준 가계산된 시뮬레이션 금액입니다. <strong>실제 최종 정산 송금액은 STEP 03 공정 완료 후 정밀 전자저울로 실측된 실제 추출 순금량(g)과 정산 완료 당일의 [정련소 순금비드 매입 시세(KRX 공인 기준가의 97.5%)]를 적용하여 최종 확정</strong>되어 계좌로 송금됩니다. (※ STEP 01에서 선입금하신 작업비는 이중 차감하지 않고, 추출된 순금 매입대금 전액을 송금해 드립니다.)
                      </span>
                    </div>

                    <label className="mt-3 flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 bg-[#0D0F14] px-3.5 py-2.5 text-xs text-zinc-200">
                      <input
                        type="checkbox"
                        checked={agreedTaxPolicy}
                        onChange={(e) => setAgreedTaxPolicy(e.target.checked)}
                        className="h-4 w-4 rounded border-white/15 bg-[#080A0E] text-emerald-500 focus:ring-emerald-500"
                      />
                      <span>
                        <strong>[세금공제 확인 동의]</strong> 법인 출금에 따른
                        세법 안내사항을 확인하였으며, 위 선택한 세금공제(또는
                        적격 증빙 확인) 후 계좌로 송금받는 것에 동의합니다.
                      </span>
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* 4. 특이사항 및 99.9% 별도 상담 요청 메모 */}
            <div>
              <label className="block text-xs font-bold text-zinc-300">
                특이사항 메모 (99.9% 고순도 정제 별도 상담 희망 시 기재)
              </label>
              <input
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="예: 우체국 택배 발송 예정 / 99.9% 정제 별도 상담 희망 등"
                className="mt-1.5 w-full rounded-2xl border border-white/15 bg-[#080A0E] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            {/* 5. 모재 상태 사진 첨부 */}
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-zinc-300">
                  모재 상태 사진 첨부 (선택, 최대 3장 · 스마트폰 촬영 즉시 업로드)
                </label>
                <span className="text-xs text-zinc-400">
                  {uploadedPhotos.length} / 3장 첨부됨
                </span>
              </div>

              <div className="mt-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                  id="material-photo-upload"
                />
                <label
                  htmlFor="material-photo-upload"
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
                    uploadedPhotos.length >= 3
                      ? "pointer-events-none border-white/10 bg-[#080A0E]/40 opacity-50"
                      : "border-white/15 bg-[#090B0F] hover:border-[#D4AF37]/60 hover:bg-[#080A0E]"
                  }`}
                >
                  <Upload className="h-7 w-7 text-[#E8C96D]" />
                  <span className="mt-2 text-sm font-bold text-zinc-200">
                    스마트폰 카메라 촬영 또는 모재 사진 업로드
                  </span>
                  <span className="mt-1 text-xs text-zinc-400">
                    전체 물량 사진, 단면 확대 사진 첨부 시 빠른 입고 승인 가능
                  </span>
                </label>
              </div>

              {uploadedPhotos.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-3">
                  {uploadedPhotos.map((photo) => (
                    <div
                      key={photo.id}
                      className="group relative overflow-hidden rounded-2xl border border-white/15 bg-[#080A0E]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.previewUrl}
                        alt={photo.name}
                        className="h-24 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(photo.id)}
                        className="absolute top-1.5 right-1.5 rounded-full bg-[#080A0E] p-1 text-rose-400 hover:bg-rose-500 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <div className="truncate px-2 py-1 text-[11px] text-zinc-300">
                        {photo.name}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 6. 필수 동의 체크박스 및 법인 계좌 웹사이트 비노출 보안 고지 */}
            <div className="space-y-3 rounded-2xl border border-white/10 bg-[#080A0E] p-4">
              <div className="flex items-start gap-2 rounded-xl border border-cyan-500/30 bg-cyan-950/20 px-3.5 py-2.5 text-xs text-cyan-200">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <span>
                  <strong>[보안 안내 · 법인 계좌 웹사이트 비노출]</strong>{" "}
                  보이스피싱·3자 사기 등 범죄 악용을 예방하기 위해 (주)이온랩의
                  작업비 입금 계좌는 웹사이트에 공개하지 않으며,{" "}
                  <strong className="text-[#F2D98D]">
                    접수 완료 즉시 의뢰인 이메일로만 안전하게 개별 발송
                  </strong>
                  됩니다.
                </span>
              </div>
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-white/15 bg-[#0F1218] text-amber-500 focus:ring-amber-500"
                />
                <span className="text-xs leading-relaxed text-zinc-300">
                  <strong className="text-[#F2D98D]">[필수 동의]</strong> 미분리
                  통기판 입고 불가 규정 및 최소 기본 작업비(도금 13만원 / 칩
                  23만원), 금도금 모재 1일 완성(오전 11시까지 접수분 한정) 정책을
                  확인하였으며, 습식 정련 공정 특성상 투입된 모재는 원형 복구가
                  불가함에 동의합니다.
                </span>
              </label>
            </div>

            {formError && (
              <div className="flex items-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-xs font-semibold text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{formError}</span>
              </div>
            )}

            {/* 예상 요금 요약 + 제출 버튼 */}
            <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row">
              <div className="text-center sm:text-left">
                <span className="text-xs text-zinc-400">
                  선택 조건 기준 기본 작업비 (그램 비례 산출)
                </span>
                <div className="text-xl font-black text-[#E8C96D]">
                  ₩{formatKRW(formEstimate.standardTotal)}
                  <span className="ml-2 text-xs font-normal text-zinc-400">
                    ({formEstimate.trackName} ·{" "}
                    {formEstimate.weight.toFixed(2)}kg /{" "}
                    {formEstimate.weightGrams.toLocaleString()}g)
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl luxury-gold-btn px-8 py-4 text-sm font-black  shadow-lg shadow-amber-500/20 transition  disabled:opacity-60 sm:w-auto sm:text-base"
              >
                <FileText className="h-5 w-5" />
                <span>
                  {isSubmitting
                    ? "클라우드 접수 및 비밀번호 발송 중..."
                    : "위탁 정련 작업 신청서 발급하기"}
                </span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* =====================================================================
          Section 8. 자주 묻는 질문 (FAQ) & 금 추출 위탁 정련 가이드 (SEO Rich Snippet 연동)
      ===================================================================== */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="border-b border-white/10 bg-[#080A0E] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-extrabold text-cyan-300">
              FAQ · GOLD REFINING KNOWLEDGE BASE
            </span>
            <h2
              id="faq-heading"
              className="mt-3 text-2xl font-black text-white sm:text-3xl"
            >
              자주 묻는 질문 (소량 금 추출 · 위탁 정련 가이드)
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              금도금 핀·커넥터·단자와 IC/BGA 반도체 칩 모재의 순금 회수율, 정련
              비용, 1인 1배치 단독 공정, 세무 정산에 대해 자주 들어오는
              질문입니다.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
            {SEO_FAQ_ITEMS.map((item, idx) => (
              <article
                key={idx}
                className="flex flex-col justify-between luxury-card rounded-2xl p-5 shadow-lg transition hover:border-[#D4AF37]/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[#D4AF37]/15 px-2.5 py-0.5 text-[11px] font-extrabold text-[#F2D98D]">
                      Q{idx + 1}. {item.category}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-extrabold leading-snug text-white sm:text-base">
                    {item.question}
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                    {item.answer}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      </main>

      {/* =====================================================================
          Section 9. Footer (기업 신뢰 정보 + 지역/업종 SEO 키워드 + 관리자 콘솔 진입점)
      ===================================================================== */}
      <footer className="bg-[#040507] py-12 text-xs text-zinc-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div>
              <div className="flex items-center gap-2 text-base font-extrabold text-white">
                <FlaskConical className="h-5 w-5 text-[#E8C96D]" />
                <span>주식회사 이온랩 (IONLAB Co., Ltd.)</span>
              </div>
              <p className="mt-2 text-zinc-400">
                소량 고순도 귀금속 정밀 습식 위탁 정련(임가공) & AI 비전 도시광산
                솔루션
              </p>
              <address className="mt-4 space-y-1 not-italic text-zinc-400">
                <p>
                  • 대표이사: 원홍식 &nbsp;|&nbsp; 사업자등록번호: 272-87-04029
                </p>
                <p>
                  • 정련센터 소재지: 경기도 평택시 고덕면 도시지원1길 116, 208호
                  (평택 G1지식산업센터)
                </p>
                <p>
                  • 고객상담 및 입고문의 : 010 5798 0188 &nbsp;|&nbsp; 이메일 :
                  techplay.blog@gmail.com
                </p>
                <p>
                  • 핵심 기술: 특허출원 제10-2026-0182129호 (선택적 금 회수 및
                  실리카 다중 여과 정련 공정)
                </p>
                <p>
                  • 패밀리 서비스:{" "}
                  <a
                    href="https://scan.techplay.blog"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.preventDefault();
                      setAiScannerModalOpen(true);
                    }}
                    className="text-zinc-300 underline decoration-white/30 underline-offset-2 transition hover:text-[#F2D98D]"
                  >
                    AI 무료 사전판독 스캐너 (scan.techplay.blog)
                  </a>
                </p>
              </address>

              {/* 공식 소셜 채널 */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <a
                  href="https://www.youtube.com/@techplayblog"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube @techplayblog"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-[#D4AF37]/50 hover:text-[#F2D98D]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className="h-4 w-4 text-[#E8C96D]"
                  >
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                  <span>YouTube</span>
                  <span className="text-zinc-500">@techplayblog</span>
                </a>
                <a
                  href="https://www.instagram.com/ionlab2024"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram @ionlab2024"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-[#D4AF37]/50 hover:text-[#F2D98D]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-4 w-4 text-[#E8C96D]"
                  >
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                  <span>Instagram</span>
                  <span className="text-zinc-500">@ionlab2024</span>
                </a>
              </div>
            </div>

            <div className="beam-border-subtle flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0B0D12] p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-bold text-zinc-300">
                    <Lock className="h-4 w-4 text-[#E8C96D]" />
                    <span>컴플라이언스 및 안전 운영 고지</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAdminOpen(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#080A0E] px-2.5 py-1 text-[11px] font-bold text-zinc-400 transition hover:border-[#D4AF37] hover:text-[#F2D98D]"
                  >
                    <Settings className="h-3 w-3" />
                    <span>정련팀 관리자 콘솔</span>
                  </button>
                </div>
                <p className="mt-2.5 leading-relaxed text-zinc-400">
                  본 서비스는 장물이나 출처가 불분명한 귀금속 스크랩의 위탁을
                  금지합니다. 적법한 전자스크랩과 산업용 모재만 표준 작업 절차(SOP)에
                  따라 안전하게 다룹니다.
                </p>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setLegalModal("terms")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-zinc-300 transition hover:border-[#D4AF37]/45 hover:text-[#F2D98D]"
                  >
                    <FileText className="h-3.5 w-3.5 text-zinc-400" />
                    <span>이용약관</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLegalModal("privacy")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/[0.07] px-3.5 py-2 text-xs font-bold text-[#F2D98D] transition hover:border-[#D4AF37]/60 hover:bg-[#D4AF37]/15"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                    <span>개인정보처리방침</span>
                  </button>
                </div>
                <p className="mt-2.5 text-[11px] text-zinc-500">
                  시행일: 2026년 12월 26일 · 위탁 정련 약관 및 개인정보 보호 안내
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-white/10 pt-6 text-center text-zinc-500">
            © {new Date().getFullYear()} IONLAB Co., Ltd. All rights reserved.
          </div>
        </div>
      </footer>

      {/* =====================================================================
          모바일 하단 플로팅 퀵 바 (모바일 엄지 터치 최적화)
      ===================================================================== */}
      <div className="fixed right-0 bottom-0 left-0 z-30 border-t border-white/10 bg-[#060709]/95 px-3 py-2.5 backdrop-blur-xl sm:hidden">
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={scrollToSimulator}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#0F1218] py-2.5 text-xs font-bold text-zinc-200"
          >
            <Calculator className="h-3.5 w-3.5 text-[#E8C96D]" />
            <span>수익계산기</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTrackerInitial({ email: "", phone: "", password: "" });
              setTrackerOpen(true);
            }}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-2.5 text-xs font-bold text-emerald-300"
          >
            <Search className="h-3.5 w-3.5" />
            <span>로그·누적량</span>
          </button>
          <button
            type="button"
            onClick={scrollToOrderForm}
            className="flex items-center justify-center gap-1 rounded-xl luxury-gold-btn py-2.5 text-xs font-black "
          >
            <span>작업접수</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 접수 완료 모달 */}
      {receiptData && (
        <ReceiptModal
          receiptData={receiptData}
          onClose={() => setReceiptData(null)}
          onOpenTracker={(email, phone, password) => {
            setReceiptData(null);
            setTrackerInitial({ email, phone, password });
            setTrackerOpen(true);
          }}
        />
      )}

      {/* 의뢰인 전용 실시간 작업 로그 & 누적 금 추출량 조회 모달 */}
      {trackerOpen && (
        <ClientTrackerView
          initialEmail={trackerInitial.email}
          initialPhone={trackerInitial.phone}
          initialPassword={trackerInitial.password}
          onClose={() => setTrackerOpen(false)}
        />
      )}

      {/* 정련팀 전용 관리자 콘솔 모달 (`/admin` 페이지와 동일 기능) */}
      {adminOpen && <AdminDashboardView onClose={() => setAdminOpen(false)} />}

      {/* AI 사전판독 스캐너 개발 중 / API 키 필요 안내 모달 */}
      {aiScannerModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setAiScannerModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-scanner-modal-title"
        >
          <div
            className="luxury-card beam-border relative w-full max-w-md rounded-3xl p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAiScannerModalOpen(false)}
              aria-label="닫기"
              className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-400 transition hover:border-white/25 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3 py-1 text-xs font-semibold text-[#F2D98D]">
              <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>BETA · 개발 진행 중</span>
            </div>

            <h3
              id="ai-scanner-modal-title"
              className="mt-4 text-xl font-extrabold text-white"
            >
              AI 비전 사전 판독 스캐너 안내
            </h3>

            <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
              AI 사전 판독 스캐너(
              <span className="font-mono text-zinc-200">scan.techplay.blog</span>
              )는 현재{" "}
              <strong className="text-white">
                개발 및 고도화가 진행 중인 베타 서비스
              </strong>
              입니다.
            </p>

            <div className="luxury-panel mt-4 flex items-start gap-2.5 rounded-2xl p-4 text-xs leading-relaxed text-zinc-300">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E8C96D]" />
              <span>
                실제 이미지 판독 기능을 이용하시려면{" "}
                <strong className="text-[#F2D98D]">별도의 API 키</strong>가
                필요합니다. API 키가 없으신 경우 판독 기능이 제한될 수
                있습니다.
              </span>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setAiScannerModalOpen(false)}
                className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-300 transition hover:border-white/30 hover:text-white"
              >
                닫기
              </button>
              <a
                href="https://scan.techplay.blog"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setAiScannerModalOpen(false)}
                className="luxury-gold-btn inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold"
              >
                <span>계속 이동하기 (scan.techplay.blog)</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 이용약관 / 개인정보처리방침 모달 */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setLegalModal(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
        >
          <div
            className="luxury-card beam-border relative flex max-h-[84vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 헤더 & 탭 */}
            <div className="border-b border-white/10 px-6 pt-6 pb-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] font-semibold tracking-wider text-[#E8C96D]">
                    IONLAB LEGAL · 주식회사 이온랩
                  </span>
                  <h3
                    id="legal-modal-title"
                    className="mt-1 text-xl font-extrabold text-white"
                  >
                    {legalModal === "terms" ? "이용약관" : "개인정보처리방침"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  aria-label="닫기"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-400 transition hover:border-white/25 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 inline-flex rounded-xl border border-white/10 bg-[#080A0E] p-1">
                <button
                  type="button"
                  onClick={() => setLegalModal("terms")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    legalModal === "terms"
                      ? "bg-[#D4AF37]/20 text-[#F2D98D]"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  이용약관
                </button>
                <button
                  type="button"
                  onClick={() => setLegalModal("privacy")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    legalModal === "privacy"
                      ? "bg-[#D4AF37]/20 text-[#F2D98D]"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  개인정보처리방침
                </button>
              </div>
            </div>

            {/* 본문 (스크롤 영역) */}
            <div className="overflow-y-auto px-6 py-5 text-xs leading-relaxed text-zinc-300 sm:text-sm">
              {legalModal === "terms" ? (
                <div className="space-y-5">
                  <p className="text-zinc-400">
                    본 약관은 주식회사 이온랩(이하 &ldquo;회사&rdquo;)이 제공하는 소규모
                    정밀 습식 금 추출·위탁 정련(임가공) 서비스(이하
                    &ldquo;서비스&rdquo;)의 이용 조건 및 권리·의무 사항을 규정합니다.
                  </p>

                  <section>
                    <h4 className="font-bold text-white">제1조 (서비스 범위 및 입고 기준)</h4>
                    <p className="mt-1.5 text-zinc-300">
                      회사는 최소 1kg(1,000g) 이상의 탈거·분리된 금도금 모재(Track 1)
                      및 IC/BGA 칩 모재(Track 2)를 대상으로 1인 1배치 단독 습식 정련을
                      수행합니다. 해체되지 않은 통기판, 플라스틱 하우징 뭉치 등
                      부적합 모재와 장물·출처 불명 스크랩은 접수 또는 작업이 거절될 수
                      있습니다.
                    </p>
                  </section>

                  <section>
                    <h4 className="font-bold text-white">제2조 (작업비 선입금 및 중량 오차 정산)</h4>
                    <p className="mt-1.5 text-zinc-300">
                      위탁 정련 작업비는 모재 입고 및 공정 착수 전 선입금을 원칙으로
                      합니다. STEP 01 입고 실측 중량이 신청 중량 대비 ±100g 이내인
                      경우 기존 요금을 유지하며, 이를 초과하는 경우 실측 중량 기준으로
                      추가 정산 또는 차액 환불을 진행합니다.
                    </p>
                  </section>

                  <section>
                    <h4 className="font-bold text-white">제3조 (예상 금액 및 현금 정산 기준)</h4>
                    <p className="mt-1.5 text-zinc-300">
                      시뮬레이터 및 접수 화면에 표시되는 금 추출량과 정산 금액은 모두
                      사전 <strong className="text-[#F2D98D]">예상 수치</strong>입니다.
                      최종 현금 정산 시에는 실제 추출된 순금 비드 중량(0.01g 단위)과
                      추출 당일 <strong className="text-white">정련소 매입가</strong>를
                      기준으로 산정하며, 선입금된 작업비는 별도 정산 후 세법상 공제
                      항목(개인 3.3% 원천징수 등)을 반영해 의뢰인 본인 명의 계좌로
                      이체합니다.
                    </p>
                  </section>

                  <section>
                    <h4 className="font-bold text-white">제4조 (공정 기록 공개 및 취소·환불)</h4>
                    <p className="mt-1.5 text-zinc-300">
                      회사는 STEP 01~04 단계별 현장 사진·영상을 의뢰인 전용 조회
                      화면에 공개합니다. 약품 투입(STEP 02) 착수 전에는 접수 취소 및
                      선입금 전액 환불(반송 택배비 의뢰인 부담)이 가능하나, 화학 공정
                      착수 이후에는 원상 복구가 불가능하므로 취소·환불이 제한됩니다.
                    </p>
                  </section>

                  <section>
                    <h4 className="font-bold text-white">제5조 (회사의 면책 및 금지 사항)</h4>
                    <p className="mt-1.5 text-zinc-300">
                      의뢰인이 제출한 모재의 실제 금 함유량 편차, 미분류 혼입물, 허위
                      신고로 인한 수율 차이 및 법적 분쟁에 대해서는 회사가 책임을 지지
                      않습니다. 장물·도난품·불법 유출 귀금속 위탁이 확인될 경우 관계
                      기관에 통보할 수 있습니다.
                    </p>
                  </section>

                  <p className="border-t border-white/10 pt-3 text-xs text-zinc-500">
                    부칙 · 시행일: 2026년 12월 26일 · 문의: 010-5798-0188 /
                    techplay.blog@gmail.com
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <p className="text-zinc-400">
                    주식회사 이온랩(이하 &ldquo;회사&rdquo;)은 「개인정보 보호법」에
                    따라 고객의 개인정보를 안전하게 처리하고 보호하기 위해 다음과
                    같이 개인정보처리방침을 수립·공개합니다.
                  </p>

                  <section>
                    <h4 className="font-bold text-white">1. 수집하는 개인정보 항목</h4>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-zinc-300">
                      <li>기본 접수·고객 식별: 성함(상호), 휴대전화번호, 이메일, 조회용 비밀번호</li>
                      <li>실물 수령 시: 수령 주소(우편번호, 도로명·상세주소)</li>
                      <li>현금 정산 시: 은행명, 계좌번호, 예금주명, 세무 신고용 정보(생년월일 6자리 또는 사업자등록번호, 선택 제출 신분증 사본)</li>
                      <li>서비스 기록: 모재 사진·영상, STEP 01~04 공정 로그, 주문·정산 이력</li>
                    </ul>
                  </section>

                  <section>
                    <h4 className="font-bold text-white">2. 개인정보의 이용 목적</h4>
                    <p className="mt-1.5 text-zinc-300">
                      위탁 정련 접수 확인, 단독 배치 작업 진행·실측 기록 안내(이메일
                      및 카카오 알림톡 발송), 실물 순금 배송, 현금 정산 및 본인 명의
                      일치 확인, 세법상 원천징수·지급명세서·세금계산서 신고, 재방문
                      고객 누적 추출량 조회 서비스 제공에 한해 이용합니다.
                    </p>
                  </section>

                  <section>
                    <h4 className="font-bold text-white">3. 보유 및 이용 기간</h4>
                    <p className="mt-1.5 text-zinc-300">
                      수집 목적 달성 시 지체 없이 파기하는 것을 원칙으로 하되,
                      전자상거래법·국세기본법 등 관계 법령에 따라 거래·정산·세무 증빙
                      기록은 <strong className="text-white">5년간</strong> 안전하게
                      분리 보관 후 파기합니다. 신분증 사본은 세무 신고 확인 완료 후
                      지체 없이 폐기 또는 법정 최소 기간 보관합니다.
                    </p>
                  </section>

                  <section>
                    <h4 className="font-bold text-white">4. 처리 위탁 및 제3자 제공</h4>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-zinc-300">
                      <li>Cloudflare, Inc. — 웹사이트 호스팅, DB(D1)·보안 스토리지(R2) 운영</li>
                      <li>주식회사 알리고(Aligo) — 주문·공정·정산 안내 카카오 알림톡 발송</li>
                      <li>우체국 등 지정 택배사 — 순금 실물 안심소포(보험등기) 배송</li>
                      <li>세무 대리인 / 국세청 — 법정 원천징수·지급명세서·세금계산서 신고</li>
                    </ul>
                  </section>

                  <section>
                    <h4 className="font-bold text-white">5. 안전성 확보 조치 및 정보주체 권리</h4>
                    <p className="mt-1.5 text-zinc-300">
                      회사는 HTTPS 암호화 전송, R2 보안 인증 열람, 관리자 PIN 접근
                      통제 등 기술적·관리적 보호조치를 적용합니다. 고객은 언제든지
                      본인 개인정보의 열람·정정·삭제를 요청할 수 있습니다.
                    </p>
                  </section>

                  <section className="luxury-panel rounded-2xl p-4 text-xs text-zinc-300">
                    <h4 className="font-bold text-[#F2D98D]">개인정보 보호책임자</h4>
                    <p className="mt-1">
                      상호: 주식회사 이온랩 (대표이사 원홍식) · 사업자등록번호:
                      272-87-04029
                    </p>
                    <p className="mt-0.5">
                      주소: 경기도 평택시 고덕면 도시지원1길 116, 208호 (평택
                      G1지식산업센터)
                    </p>
                    <p className="mt-0.5">
                      연락처: 010-5798-0188 · 이메일: techplay.blog@gmail.com
                    </p>
                  </section>

                  <p className="border-t border-white/10 pt-3 text-xs text-zinc-500">
                    시행일: 2026년 12월 26일
                  </p>
                </div>
              )}
            </div>

            {/* 하단 닫기 바 */}
            <div className="flex items-center justify-end border-t border-white/10 px-6 py-4">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="luxury-gold-btn inline-flex items-center justify-center rounded-xl px-5 py-2 text-xs font-extrabold"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
