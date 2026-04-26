import { Redirect } from 'expo-router'

import { slideRoutes } from '@/presentation/slides'

export default function HomeScreen() {
  return <Redirect href={`/${slideRoutes[0]}` as const} />
}
