import { TrainingPlayer } from '@/features/player/TrainingPlayer';

type TrainingPlayerPageProps = {
  params: { id: string };
};

export default function TrainingPlayerPage({ params }: TrainingPlayerPageProps) {
  return <TrainingPlayer scenarioId={params.id} />;
}
