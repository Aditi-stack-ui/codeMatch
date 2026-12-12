import { useSelector } from 'react-redux';

export default function useThresholds() {
  const { flagAt, reviewAt, k, w } = useSelector((s) => s.config);
  const level = (score) => (score >= flagAt ? 'high' : score >= reviewAt ? 'medium' : 'low');
  return { level, flagAt, reviewAt, k, w };
}