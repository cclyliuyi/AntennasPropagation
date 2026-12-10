import type { MethodId } from '../utils/methodologyTransfer.ts';
import { T1ConvolutionStage } from './T1ConvolutionStage.tsx';
import {
  T2CoherenceStage,
  T3ScalePerspectiveStage,
  T4FourierDualityStage,
} from './MethodologyStagesA.tsx';
import {
  T5ConservationStage,
  T6ParetoStage,
  T7OrthogonalModesStage,
  T8UncertaintyStage,
} from './MethodologyStagesB.tsx';

interface MethodologyInteractiveStageProps {
  methodId: MethodId;
}

export function MethodologyInteractiveStage({
  methodId,
}: MethodologyInteractiveStageProps) {
  switch (methodId) {
    case 'T1':
      return <T1ConvolutionStage />;
    case 'T2':
      return <T2CoherenceStage />;
    case 'T3':
      return <T3ScalePerspectiveStage />;
    case 'T4':
      return <T4FourierDualityStage />;
    case 'T5':
      return <T5ConservationStage />;
    case 'T6':
      return <T6ParetoStage />;
    case 'T7':
      return <T7OrthogonalModesStage />;
    case 'T8':
      return <T8UncertaintyStage />;
    default:
      return null;
  }
}
