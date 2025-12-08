import { useState, useCallback, useEffect, useRef } from 'react';
import {
  reportApi,
  ReportDetailResponse,
  ReportProgressEvent
} from '../services/api';

interface UseReportReturn {
  // 상태
  report: ReportDetailResponse | null;
  isAnalyzing: boolean;
  progress: ReportProgressEvent | null;
  error: string | null;

  // 액션
  triggerAnalysis: () => void;
  fetchLatestReport: () => Promise<void>;
  clearError: () => void;
}

export function useReport(): UseReportReturn {
  const [report, setReport] = useState<ReportDetailResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState<ReportProgressEvent | null>(null);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<(() => void) | null>(null);

  // SSE 분석 트리거
  const triggerAnalysis = useCallback(() => {
    // 이미 분석 중이면 무시
    if (isAnalyzing) return;

    // 기존 연결 정리
    if (abortRef.current) {
      abortRef.current();
    }

    setIsAnalyzing(true);
    setError(null);
    setProgress(null);

    abortRef.current = reportApi.streamAnalysis(
      // onProgress
      (event) => {
        setProgress(event);
      },
      // onResult
      (resultReport) => {
        setReport(resultReport);
      },
      // onError
      (errorMsg) => {
        setError(errorMsg);
        setIsAnalyzing(false);
      },
      // onDone
      () => {
        setIsAnalyzing(false);
        setProgress(null);
      }
    );
  }, [isAnalyzing]);

  // 최신 완료된 보고서 조회
  const fetchLatestReport = useCallback(async () => {
    try {
      const latestReport = await reportApi.getLatestReport();
      setReport(latestReport);
    } catch (err: any) {
      // 404는 보고서가 없는 경우 - 에러 아님
      if (!err.message?.includes('404')) {
        console.error('Report fetch error:', err);
      }
    }
  }, []);

  // 에러 클리어
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // 컴포넌트 마운트 시 최신 보고서 조회
  useEffect(() => {
    fetchLatestReport();

    // 클린업
    return () => {
      if (abortRef.current) {
        abortRef.current();
      }
    };
  }, []);

  return {
    report,
    isAnalyzing,
    progress,
    error,
    triggerAnalysis,
    fetchLatestReport,
    clearError,
  };
}
