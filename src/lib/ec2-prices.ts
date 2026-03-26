/** Uma linha On-Demand por tipo (primeira ocorrência na região). */
export type Ec2OnDemandOption = {
  instanceType: string;
  hourlyUsd: number;
};

export function listUsEastOnDemandOptions(
  instances: Array<{
    instanceType: string;
    region: string;
    pricePerHour: number;
  }>,
  region = "us-east-1",
): Ec2OnDemandOption[] {
  const byType = new Map<string, number>();
  for (const row of instances) {
    if (row.region !== region) continue;
    if (!byType.has(row.instanceType))
      byType.set(row.instanceType, row.pricePerHour);
  }
  return [...byType.entries()]
    .map(([instanceType, hourlyUsd]) => ({ instanceType, hourlyUsd }))
    .sort((a, b) => a.instanceType.localeCompare(b.instanceType));
}
