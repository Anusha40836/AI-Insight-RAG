export function chartToText(chart) {
  const { title, description, xAxis, yAxis } = chart;
  const xLabels = xAxis.values.join(", ");
  const yValues = yAxis.values.join(", ");
  return `${title}: ${description}. ${yAxis.label} across ${xAxis.label}s. Labels: ${xLabels}. Values: ${yValues}.`;
}
