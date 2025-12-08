import { InteractionReport } from '../types';

const LEVEL_EMOJI = {
  RED: '🔴',
  YELLOW: '🟡',
  GREEN: '🟢'
} as const;

/**
 * JSON 보고서를 마크다운으로 변환 (raw_data 포함하여 매핑 정보 표시)
 */
export const convertReportToMarkdown = (report: InteractionReport, rawData?: any): string => {
  let markdown = '';

  // 제목과 위험도
  markdown += `# 약물 상호작용 분석 결과 ${LEVEL_EMOJI[report.overall_level]}\n\n`;

  // 분석 대상 (입력 → 성분 매핑)
  if (rawData) {
    markdown += renderAnalysisTarget(rawData);
  }

  // 요약
  markdown += `## 요약\n${report.summary}\n\n`;

  // 상세 내용 (LLM 분석)
  if (report.details && report.details.length > 0) {
    markdown += `## AI 분석 상세\n`;
    report.details.forEach(detail => {
      markdown += `${detail}\n`;
    });
    markdown += `\n`;
  }

  // 권장 조치
  if (report.actions && report.actions.length > 0) {
    markdown += `## 권장 조치\n`;
    report.actions.forEach(action => {
      markdown += `${action}\n`;
    });
    markdown += `\n`;
  }

  // 약물 쌍별 상세
  if (report.per_pair && report.per_pair.length > 0) {
    markdown += renderPerPair(report.per_pair);
  }

  // 개인 맞춤 분석
  if (report.personal_analysis && report.personal_analysis.length > 0) {
    markdown += renderPersonalAnalysis(report.personal_analysis);
  }

  // FAERS 부작용 데이터
  const foodOnly = rawData?.food_only === true;
  if (!foodOnly) {
    markdown += renderFaersData(rawData);
  }

  // 약물 상세 정보 (Thinking 모드)
  if (report.drug_info && report.drug_info.length > 0) {
    markdown += renderDrugInfo(report.drug_info);
  }

  // 출처
  if (report.sources && report.sources.length > 0) {
    markdown += `## 참고 자료\n${report.sources.join(', ')}\n\n`;
  }

  // 면책 조항
  markdown += `---\n*${report.disclaimer}*\n`;

  return markdown;
};

/**
 * 분석 대상 렌더링
 */
const renderAnalysisTarget = (rawData: any): string => {
  let markdown = `## 분석 대상\n`;

  const drugMappings = rawData.mappings || {};
  const inputDrugs = rawData.input_drugs || [];
  const userInputToProductName = rawData.user_input_to_product_name || {};
  const foundDrugs = rawData.found_drugs || [];

  // 약물 매핑
  if (inputDrugs.length > 0) {
    markdown += `**약물:**\n`;
    inputDrugs.forEach((drug: string) => {
      const mappedIds = drugMappings[drug] || [];
      const matchedProduct = userInputToProductName[drug];
      if (mappedIds.length > 0) {
        const drugNames = mappedIds.map((id: string) => {
          const found = foundDrugs.find((d: any) => d.drugbank_id === id);
          return found ? found.name : id;
        });
        if (matchedProduct && matchedProduct !== drug) {
          markdown += `- ${drug} → **${matchedProduct}** (${drugNames.join(', ')})\n`;
        } else {
          markdown += `- ${drug} → ${drugNames.join(', ')}\n`;
        }
      } else {
        markdown += `- ${drug} (매핑 실패)\n`;
      }
    });
    markdown += `\n`;
  }

  // 영양제 매핑
  const supplementMappings = rawData.supplement_mappings || {};
  const inputSupplements = rawData.input_supplements || [];
  if (inputSupplements.length > 0) {
    markdown += `**영양제/건강식품:**\n`;
    inputSupplements.forEach((supp: string) => {
      const mappedIds = supplementMappings[supp] || [];
      const matchedProduct = userInputToProductName[supp];
      if (mappedIds.length > 0) {
        const ingredientNames = mappedIds.map((id: string) => {
          const found = foundDrugs.find((d: any) => d.drugbank_id === id);
          return found ? found.name : id;
        });
        if (matchedProduct && matchedProduct !== supp) {
          markdown += `- ${supp} → **${matchedProduct}** (${ingredientNames.join(', ')})\n`;
        } else {
          markdown += `- ${supp} → ${ingredientNames.join(', ')}\n`;
        }
      } else {
        markdown += `- ${supp} (성분 매핑 실패)\n`;
      }
    });
    markdown += `\n`;
  }

  // 음식
  const inputFoods = rawData.input_foods || [];
  if (inputFoods.length > 0) {
    markdown += `**음식:** ${inputFoods.join(', ')}\n\n`;
  }

  return markdown;
};

/**
 * 약물 쌍별 분석 렌더링
 */
const renderPerPair = (perPair: InteractionReport['per_pair']): string => {
  if (!perPair) return '';

  let markdown = `## 약물 쌍별 분석\n`;
  perPair.forEach(pair => {
    const pairLevel = pair.level === 'RED' ? '🔴' : pair.level === 'YELLOW' ? '🟡' : '🟢';
    markdown += `\n### ${pairLevel} ${pair.pair.join(' + ')}\n`;
    pair.bullets.forEach(bullet => {
      markdown += `${bullet}\n`;
    });
    if (pair.sources && pair.sources.length > 0) {
      markdown += `출처: ${pair.sources.join(', ')}\n`;
    }
  });
  markdown += `\n`;
  return markdown;
};

/**
 * 개인 맞춤 분석 렌더링
 */
const renderPersonalAnalysis = (personalAnalysis: NonNullable<InteractionReport['personal_analysis']>): string => {
  let markdown = `## 개인 맞춤 분석\n`;
  markdown += `*사용자 프로필 기반 맞춤 주의사항*\n\n`;
  personalAnalysis.forEach(analysis => {
    const levelIcon = analysis.level === 'RED' ? '🔴' : '🟡';
    markdown += `### ${levelIcon} ${analysis.topic} 관련 주의사항\n`;
    markdown += `**해당 약물**: ${analysis.drug}\n\n`;
    markdown += `**근거**: ${analysis.reason}\n\n`;
    markdown += `**권장사항**: ${analysis.recommendation}\n\n`;
  });
  return markdown;
};

/**
 * FAERS 데이터 렌더링
 */
const renderFaersData = (rawData: any): string => {
  let markdown = `## FAERS 실제 부작용 보고\n`;
  markdown += `*FDA 부작용 보고 시스템 기반 실제 사례*\n\n`;

  if (rawData?.faers_interactions && rawData.faers_interactions.length > 0) {
    rawData.faers_interactions.slice(0, 10).forEach((faers: any, idx: number) => {
      const drugs = typeof faers.drugs === 'string' ? faers.drugs : (faers.drugs?.join(' + ') || '알 수 없음');
      const seriousTag = faers.serious ? '[심각] ' : '';
      markdown += `${idx + 1}. ${seriousTag}**${drugs}** 병용 → ${faers.side_effect} (${faers.reports_count || 0}건 보고)\n\n`;
    });
    if (rawData.faers_interactions.length > 10) {
      markdown += `... 외 ${rawData.faers_interactions.length - 10}건\n\n`;
    }
  } else {
    markdown += `해당 약물 조합에 대한 FAERS 보고 데이터가 없습니다.\n\n`;
  }

  return markdown;
};

/**
 * 약물 상세 정보 렌더링 (Thinking 모드)
 */
const renderDrugInfo = (drugInfo: NonNullable<InteractionReport['drug_info']>): string => {
  let markdown = `## 약물/성분 상세 정보\n`;
  markdown += `*Thinking 모드 심층 분석*\n\n`;

  drugInfo.forEach((drug: any) => {
    markdown += `### ${drug.name}\n`;
    if (drug.indication) {
      markdown += `**적응증:** ${drug.indication}\n\n`;
    }
    if (drug.mechanism) {
      markdown += `**작용 기전:** ${drug.mechanism}\n\n`;
    }
    if (drug.half_life) {
      markdown += `**반감기:** ${drug.half_life}\n\n`;
    }
    if (drug.cautions && drug.cautions.length > 0) {
      markdown += `**주의사항:**\n`;
      drug.cautions.forEach((caution: string) => {
        markdown += `- ${caution}\n`;
      });
      markdown += `\n`;
    }
  });

  return markdown;
};
