import { Button, Stack, Text } from "@dna/web"

export function App() {
  return (
    <Stack padding="xl" gap="md" maxWidth="md">
      <Text style="heading.lg" level={1}>Bloc</Text>
      <Text>Nurse workforce re-planning prototype. Screens land here.</Text>
      <Stack direction="row">
        <Button label="Report incident" variant="primary" />
      </Stack>
    </Stack>
  )
}
