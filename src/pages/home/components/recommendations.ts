import { usePublicRecommendations } from '@/features/recommendations/queries'

// One request feeds both the featured item at the top and the list below it
export const HOME_RECOMMENDATIONS = 9

export const useHomeRecommendations = () => usePublicRecommendations(HOME_RECOMMENDATIONS)
