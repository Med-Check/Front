import { useState } from 'react';
import { getToken, API_BASE_URL } from '../services/api';
import { Entities, InteractionReport } from '../types';

interface PendingInteraction {
  originalQuery: string;
  entities: Entities;
  profileDrugs: string[];
  profileSupplements: string[];
  profileConditions: string[];
  age: number | null;
  gender: string | null;
  mergedDrugs: string[];
  mergedSupplements: string[];
}

/**
 * 상호작용 체크 커스텀 훅
 * 약물/영양제/음식 간의 상호작용을 체크하는 로직을 캡슐화
 *
 * 참고: 현재 ChatInterface에서는 SSE를 직접 사용하고 있음
 * 이 훅은 레거시 호환성을 위해 유지
 */
export const useInteractionCheck = () => {
  const [isChecking, setIsChecking] = useState(false);

  const convertReportToMarkdown = (report: InteractionReport): string => {
    let markdown = '';

    // 요약
    if (report.summary) {
      markdown += '## 📊 요약\n\n';
      markdown += report.summary + '\n\n';
    }

    // 상세 내용
    if (report.details && report.details.length > 0) {
      markdown += '## AI 분석 상세\n\n';
      report.details.forEach(detail => {
        markdown += `${detail}\n`;
      });
      markdown += '\n';
    }

    // 권장 조치
    if (report.actions && report.actions.length > 0) {
      markdown += '## 💡 권장 조치\n\n';
      report.actions.forEach((action, index) => {
        markdown += `${index + 1}. ${action}\n`;
      });
      markdown += '\n';
    }

    // 약물 쌍별 분석
    if (report.per_pair && report.per_pair.length > 0) {
      markdown += '## 약물 쌍별 분석\n\n';
      report.per_pair.forEach(pair => {
        const levelIcon = pair.level === 'RED' ? '🔴' : pair.level === 'YELLOW' ? '🟡' : '🟢';
        markdown += `### ${levelIcon} ${pair.pair.join(' + ')}\n`;
        pair.bullets.forEach(bullet => {
          markdown += `${bullet}\n`;
        });
        if (pair.sources && pair.sources.length > 0) {
          markdown += `출처: ${pair.sources.join(', ')}\n`;
        }
        markdown += '\n';
      });
    }

    // 출처
    if (report.sources && report.sources.length > 0) {
      markdown += '## 참고 자료\n\n';
      markdown += report.sources.join(', ') + '\n\n';
    }

    markdown += '\n---\n';
    markdown += `*${report.disclaimer}*\n`;

    return markdown;
  };

  const checkInteraction = async (pending: PendingInteraction): Promise<string> => {
    setIsChecking(true);
    try {
      const backendPayload = {
        drugs: pending.entities.drugs || [],
        supplements: pending.entities.supplements || [],
        foods: pending.entities.foods || [],
        user_query: pending.originalQuery,
        mode: 'simple',
        user_profile: {
          age: pending.age,
          gender: pending.gender,
          medications: pending.profileDrugs,
          supplements: pending.profileSupplements,
          conditions: pending.profileConditions,
        }
      };

      console.log('백엔드 전송:', backendPayload);

      const token = getToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}/interactions/check`, {
        method: 'POST',
        headers,
        body: JSON.stringify(backendPayload)
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('인증이 필요합니다. 다시 로그인해주세요.');
        }
        throw new Error(`백엔드 API 오류: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('백엔드 응답:', result);

      if (result.report && typeof result.report === 'object') {
        return convertReportToMarkdown(result.report as InteractionReport);
      }

      if (result.report && typeof result.report === 'string') {
        return result.report;
      }

      return '상호작용 분석 결과를 가져왔으나 보고서 생성에 실패했습니다.\n\n' +
             JSON.stringify(result.raw_data, null, 2);

    } catch (error) {
      console.error('오류:', error);
      return '상호작용 정보를 가져오는 중 오류가 발생했습니다.';
    } finally {
      setIsChecking(false);
    }
  };

  return {
    checkInteraction,
    isChecking,
  };
};
