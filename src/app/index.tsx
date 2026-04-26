import { Redirect } from 'expo-router'

import { slideRoutes } from './_layout'

export default function HomeScreen() {
  return <Redirect href={`/${slideRoutes[0]}`} />
}
