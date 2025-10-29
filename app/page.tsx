"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function LabCalculator() {
  const [L, setL] = useState(0.5) // длина нити в метрах
  const [m, setM] = useState(0.05) // масса шара в кг
  const g = 9.8 // ускорение свободного падения

  const [deltaTheta, setDeltaTheta] = useState(1) // погрешность угла в градусах (цена деления)
  const [deltaL, setDeltaL] = useState(0.001) // погрешность длины нити в метрах
  const [deltaM, setDeltaM] = useState(0.001) // погрешность массы в кг

  // Упражнение 1: пластилин-пластилин
  const [exercise1Data, setExercise1Data] = useState([
    { angle: 15, measurements: [0, 0, 0] },
    { angle: 10, measurements: [0, 0, 0] },
    { angle: 5, measurements: [0, 0, 0] },
  ])

  // Упражнение 2: пластилин-металл
  const [exercise2Data, setExercise2Data] = useState([
    { angle: 15, measurements: [0, 0, 0] },
    { angle: 10, measurements: [0, 0, 0] },
    { angle: 5, measurements: [0, 0, 0] },
  ])

  const calculateEnergyLossByFormula = (initialAngle: number, finalAngle: number) => {
    const alpha01Rad = (initialAngle * Math.PI) / 180
    const alphaRad = (finalAngle * Math.PI) / 180

    const sin2_alpha01_half = Math.sin(alpha01Rad / 2) ** 2
    const sin2_alpha_half = Math.sin(alphaRad / 2) ** 2

    // Формула (1.55): ΔE = 2mgL(sin²(α₀₁/2) - 2sin²(α/2))
    return 2 * m * g * L * (sin2_alpha01_half - 2 * sin2_alpha_half)
  }

  const calculateDelta = (initialAngle: number, finalAngle: number) => {
    const alpha01Rad = (initialAngle * Math.PI) / 180
    const alphaRad = (finalAngle * Math.PI) / 180

    const sin2_alpha01_half = Math.sin(alpha01Rad / 2) ** 2
    const sin2_alpha_half = Math.sin(alphaRad / 2) ** 2

    if (sin2_alpha01_half === 0) return 0

    // Формула (1.56): δ = 1 - 2(sin²(α/2))/(sin²(α₀₁/2))
    return 1 - (2 * sin2_alpha_half) / sin2_alpha01_half
  }

  // Расчет высоты по углу
  const calculateHeight = (angle: number) => {
    const angleRad = (angle * Math.PI) / 180
    return L * (1 - Math.cos(angleRad))
  }

  // Расчет скорости по высоте
  const calculateVelocity = (height: number) => {
    return Math.sqrt(2 * g * height)
  }

  // Расчет кинетической энергии
  const calculateEnergy = (velocity: number) => {
    return 0.5 * m * velocity * velocity
  }

  // Расчет энергии по углу
  const getEnergyByAngle = (angle: number) => {
    const h = calculateHeight(angle)
    const v = calculateVelocity(h)
    return calculateEnergy(v)
  }

  // Погрешность высоты: Δh = L·sin(θ)·Δθ (в радианах)
  const calculateDeltaHeight = (angle: number) => {
    const angleRad = (angle * Math.PI) / 180
    const deltaThetaRad = (deltaTheta * Math.PI) / 180
    return L * Math.sin(angleRad) * deltaThetaRad
  }

  // Погрешность скорости: Δv = √(g/2h)·Δh
  const calculateDeltaVelocity = (angle: number) => {
    const h = calculateHeight(angle)
    const deltaH = calculateDeltaHeight(angle)
    if (h === 0) return 0
    return Math.sqrt(g / (2 * h)) * deltaH
  }

  // Погрешность энергии: ΔE = E·√((Δm/m)² + 2(Δv/v)²)
  const calculateDeltaEnergy = (angle: number) => {
    const h = calculateHeight(angle)
    const v = calculateVelocity(h)
    const E = calculateEnergy(v)
    const deltaV = calculateDeltaVelocity(angle)

    if (v === 0 || m === 0) return 0

    const relativeMassError = deltaM / m
    const relativeVelocityError = deltaV / v

    return E * Math.sqrt(relativeMassError ** 2 + 4 * relativeVelocityError ** 2)
  }

  // Относительная погрешность энергии
  const calculateRelativeEnergyError = (angle: number) => {
    const E = getEnergyByAngle(angle)
    const deltaE = calculateDeltaEnergy(angle)
    if (E === 0) return 0
    return (deltaE / E) * 100
  }

  // Обновление данных упражнения 1
  const updateExercise1 = (rowIndex: number, measurementIndex: number, value: number) => {
    const newData = [...exercise1Data]
    newData[rowIndex].measurements[measurementIndex] = value
    setExercise1Data(newData)
  }

  // Обновление данных упражнения 2
  const updateExercise2 = (rowIndex: number, measurementIndex: number, value: number) => {
    const newData = [...exercise2Data]
    newData[rowIndex].measurements[measurementIndex] = value
    setExercise2Data(newData)
  }

  // Расчет среднего значения и энергии
  const calculateResults = (measurements: number[]) => {
    const validMeasurements = measurements.filter((m) => m > 0)
    if (validMeasurements.length === 0) return { avg: 0, energy: 0, energyLoss: 0 }

    const avg = validMeasurements.reduce((a, b) => a + b, 0) / validMeasurements.length
    const energy = getEnergyByAngle(avg)
    return { avg, energy }
  }

  // Пример расчета
  const exampleAngle = 15
  const exampleHeight = calculateHeight(exampleAngle)
  const exampleVelocity = calculateVelocity(exampleHeight)
  const exampleEnergy = calculateEnergy(exampleVelocity)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Лабораторная работа 5А</h1>
          <p className="text-lg text-gray-600">Изучение неупругих и упругих столкновений</p>
        </div>

        <Card className="mb-8 bg-gradient-to-r from-indigo-50 to-blue-50 shadow-lg border-indigo-200">
          <CardHeader>
            <CardTitle className="text-indigo-900">Формулы для расчетов</CardTitle>
            <CardDescription>Основные формулы из методического пособия</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-white p-4 rounded-lg border border-indigo-200">
              <p className="text-sm font-semibold text-indigo-900 mb-2">
                Формула (1.54) - Общая формула потерь энергии
              </p>
              <p className="font-mono text-base text-gray-800">ΔE = 2m₁gL[sin²(α₀₁/2) - sin²(α/2)] - 2m₂gL sin²(α/2)</p>
              <p className="text-xs text-gray-600 mt-1">
                где m₁, m₂ - массы шаров, α₀₁ - начальный угол, α - конечный угол
              </p>
            </div>

            <div className="bg-white p-4 rounded-lg border border-green-200">
              <p className="text-sm font-semibold text-green-900 mb-2">Формула (1.55) - При m₁ = m₂ = m</p>
              <p className="font-mono text-base text-gray-800">ΔE = 2mgL[sin²(α₀₁/2) - 2sin²(α/2)]</p>
              <p className="text-xs text-gray-600 mt-1">Упрощенная формула для равных масс (используется в расчетах)</p>
            </div>

            <div className="bg-white p-4 rounded-lg border border-orange-200">
              <p className="text-sm font-semibold text-orange-900 mb-2">Формула (1.56) - Доля потерянной энергии</p>
              <p className="font-mono text-base text-gray-800">δ = ΔE/K₁ = 1 - 2sin²(α/2) / sin²(α₀₁/2)</p>
              <p className="text-xs text-gray-600 mt-1">где K₁ - начальная кинетическая энергия первого шара</p>
            </div>

            <div className="bg-white p-4 rounded-lg border border-indigo-200">
              <p className="text-sm font-semibold text-indigo-900 mb-2">Дополнительные формулы</p>
              <div className="space-y-2 text-sm">
                <p className="font-mono">h = L(1 - cos θ) - высота подъема</p>
                <p className="font-mono">v = √(2gh) - скорость</p>
                <p className="font-mono">E = ½mv² - кинетическая энергия</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-8 bg-white shadow-lg">
          <CardHeader>
            <CardTitle>Параметры установки</CardTitle>
            <CardDescription>Введите параметры вашей экспериментальной установки</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Длина нити L (м)</label>
                <Input
                  type="number"
                  value={L}
                  onChange={(e) => setL(Number.parseFloat(e.target.value) || 0.5)}
                  step="0.01"
                  className="text-center text-xl font-bold"
                />
                <p className="text-xs text-gray-500">Измерьте длину нити от точки подвеса до центра шара</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Масса шара m (кг)</label>
                <Input
                  type="number"
                  value={m}
                  onChange={(e) => setM(Number.parseFloat(e.target.value) || 0.05)}
                  step="0.001"
                  className="text-center text-xl font-bold"
                />
                <p className="text-xs text-gray-500">Взвесьте шар на весах</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Ускорение g (м/с²)</label>
                <div className="text-center text-xl font-bold text-blue-600 py-2 bg-blue-50 rounded border">{g}</div>
                <p className="text-xs text-gray-500">Константа (ускорение свободного падения)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-8 bg-gradient-to-r from-red-50 to-orange-50 shadow-lg border-red-200">
          <CardHeader>
            <CardTitle className="text-red-900">Калькулятор погрешностей</CardTitle>
            <CardDescription>Введите погрешности измерительных приборов</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Погрешность угла Δθ (град)</label>
                <Input
                  type="number"
                  value={deltaTheta}
                  onChange={(e) => setDeltaTheta(Number.parseFloat(e.target.value) || 1)}
                  step="0.1"
                  className="text-center"
                />
                <p className="text-xs text-gray-500">Обычно равна цене деления шкалы (1°)</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Погрешность длины ΔL (м)</label>
                <Input
                  type="number"
                  value={deltaL}
                  onChange={(e) => setDeltaL(Number.parseFloat(e.target.value) || 0.001)}
                  step="0.001"
                  className="text-center"
                />
                <p className="text-xs text-gray-500">Точность линейки (обычно 0.001 м)</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Погрешность массы Δm (кг)</label>
                <Input
                  type="number"
                  value={deltaM}
                  onChange={(e) => setDeltaM(Number.parseFloat(e.target.value) || 0.001)}
                  step="0.001"
                  className="text-center"
                />
                <p className="text-xs text-gray-500">Точность весов (обычно 0.001 кг)</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg border border-red-200">
              <h3 className="font-semibold text-red-900 mb-4">Расчет погрешностей для разных углов</h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-red-100">
                      <th className="border border-gray-300 p-3">θ (град)</th>
                      <th className="border border-gray-300 p-3">E (Дж)</th>
                      <th className="border border-gray-300 p-3">Δh (м)</th>
                      <th className="border border-gray-300 p-3">Δv (м/с)</th>
                      <th className="border border-gray-300 p-3">ΔE (Дж)</th>
                      <th className="border border-gray-300 p-3">ε (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[15, 10, 5].map((angle) => {
                      const E = getEnergyByAngle(angle)
                      const deltaH = calculateDeltaHeight(angle)
                      const deltaV = calculateDeltaVelocity(angle)
                      const deltaE = calculateDeltaEnergy(angle)
                      const relativeError = calculateRelativeEnergyError(angle)

                      return (
                        <tr key={angle} className="hover:bg-red-50">
                          <td className="border border-gray-300 p-3 text-center font-bold">{angle}</td>
                          <td className="border border-gray-300 p-3 text-center">{E.toFixed(6)}</td>
                          <td className="border border-gray-300 p-3 text-center">{deltaH.toFixed(6)}</td>
                          <td className="border border-gray-300 p-3 text-center">{deltaV.toFixed(6)}</td>
                          <td className="border border-gray-300 p-3 text-center font-semibold text-red-600">
                            {deltaE.toFixed(6)}
                          </td>
                          <td className="border border-gray-300 p-3 text-center font-bold text-red-700">
                            {relativeError.toFixed(2)}%
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 p-4 bg-orange-50 rounded border border-orange-200">
                <p className="text-sm text-orange-900">
                  <strong>Примечание:</strong> Относительная погрешность ε показывает точность измерений. Чем меньше
                  угол, тем больше относительная погрешность, так как абсолютная погрешность становится сопоставимой с
                  измеряемой величиной.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-8 bg-gradient-to-r from-green-50 to-emerald-50 shadow-lg border-green-200">
          <CardHeader>
            <CardTitle className="text-green-900">Пример расчета</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-lg border border-green-200">
                <p className="text-sm text-gray-600 mb-2">Шаг 1: Высота подъема</p>
                <p className="font-mono text-lg">
                  h = L(1 - cos θ) = {L}(1 - cos {exampleAngle}°) ={" "}
                  <span className="font-bold text-green-600">{exampleHeight.toFixed(4)} м</span>
                </p>
              </div>

              <div className="bg-white p-4 rounded-lg border border-green-200">
                <p className="text-sm text-gray-600 mb-2">Шаг 2: Скорость перед ударом</p>
                <p className="font-mono text-lg">
                  v = √(2gh) = √(2 × {g} × {exampleHeight.toFixed(4)}) ={" "}
                  <span className="font-bold text-green-600">{exampleVelocity.toFixed(3)} м/с</span>
                </p>
              </div>

              <div className="bg-white p-4 rounded-lg border border-green-200">
                <p className="text-sm text-gray-600 mb-2">Шаг 3: Кинетическая энергия</p>
                <p className="font-mono text-lg">
                  E = ½mv² = ½ × {m} × {exampleVelocity.toFixed(3)}² ={" "}
                  <span className="font-bold text-green-600">{exampleEnergy.toFixed(4)} Дж</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="exercise1" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="exercise1">Упражнение 1: Пластилин-Пластилин</TabsTrigger>
            <TabsTrigger value="exercise2">Упражнение 2: Пластилин-Металл</TabsTrigger>
          </TabsList>

          {/* Упражнение 1 */}
          <TabsContent value="exercise1">
            <Card className="bg-white shadow-lg">
              <CardHeader>
                <CardTitle>Неупругий удар (пластилин-пластилин)</CardTitle>
                <CardDescription>Введите углы отклонения после удара для каждого измерения</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-blue-100">
                        <th className="border border-gray-300 p-3 text-left">α₀₁ (град)</th>
                        <th className="border border-gray-300 p-3 text-center">Измерение 1</th>
                        <th className="border border-gray-300 p-3 text-center">Измерение 2</th>
                        <th className="border border-gray-300 p-3 text-center">Измерение 3</th>
                        <th className="border border-gray-300 p-3 text-center">Среднее α (град)</th>
                        <th className="border border-gray-300 p-3 text-center">ΔE (Дж)</th>
                        <th className="border border-gray-300 p-3 text-center">δ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {exercise1Data.map((row, rowIndex) => {
                        const results = calculateResults(row.measurements)
                        const validMeasurements = row.measurements.filter((m) => m > 0)
                        const avgFinalAngle =
                          validMeasurements.length > 0
                            ? validMeasurements.reduce((a, b) => a + b, 0) / validMeasurements.length
                            : 0

                        const deltaE = avgFinalAngle > 0 ? calculateEnergyLossByFormula(row.angle, avgFinalAngle) : 0
                        const delta = avgFinalAngle > 0 ? calculateDelta(row.angle, avgFinalAngle) : 0

                        return (
                          <tr key={rowIndex} className="hover:bg-blue-50">
                            <td className="border border-gray-300 p-3 font-bold text-center">{row.angle}</td>
                            {row.measurements.map((measurement, measIndex) => (
                              <td key={measIndex} className="border border-gray-300 p-3">
                                <Input
                                  type="number"
                                  value={measurement || ""}
                                  onChange={(e) =>
                                    updateExercise1(rowIndex, measIndex, Number.parseFloat(e.target.value) || 0)
                                  }
                                  placeholder="0"
                                  className="w-full text-center"
                                />
                              </td>
                            ))}
                            <td className="border border-gray-300 p-3 text-center font-semibold bg-blue-50">
                              {results.avg > 0 ? results.avg.toFixed(1) : "-"}
                            </td>
                            <td className="border border-gray-300 p-3 text-center font-bold bg-red-50 text-red-600">
                              {deltaE > 0 ? deltaE.toFixed(6) : "-"}
                            </td>
                            <td className="border border-gray-300 p-3 text-center font-bold bg-orange-50 text-orange-600">
                              {delta > 0 ? delta.toFixed(4) : "-"}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 p-4 bg-blue-50 rounded border border-blue-200">
                  <p className="text-sm text-blue-900">
                    <strong>Примечание:</strong> ΔE рассчитывается по формуле (1.55), δ - по формуле (1.56). Значение δ
                    показывает долю энергии, потерянной при неупругой деформации.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Упражнение 2 */}
          <TabsContent value="exercise2">
            <Card className="bg-white shadow-lg">
              <CardHeader>
                <CardTitle>Более упругий удар (пластилин-металл)</CardTitle>
                <CardDescription>Введите углы отклонения после удара для каждого измерения</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-purple-100">
                        <th className="border border-gray-300 p-3 text-left">α₀₁ (град)</th>
                        <th className="border border-gray-300 p-3 text-center">Измерение 1</th>
                        <th className="border border-gray-300 p-3 text-center">Измерение 2</th>
                        <th className="border border-gray-300 p-3 text-center">Измерение 3</th>
                        <th className="border border-gray-300 p-3 text-center">Среднее α (град)</th>
                        <th className="border border-gray-300 p-3 text-center">ΔE (Дж)</th>
                        <th className="border border-gray-300 p-3 text-center">δ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {exercise2Data.map((row, rowIndex) => {
                        const results = calculateResults(row.measurements)
                        const validMeasurements = row.measurements.filter((m) => m > 0)
                        const avgFinalAngle =
                          validMeasurements.length > 0
                            ? validMeasurements.reduce((a, b) => a + b, 0) / validMeasurements.length
                            : 0

                        const deltaE = avgFinalAngle > 0 ? calculateEnergyLossByFormula(row.angle, avgFinalAngle) : 0
                        const delta = avgFinalAngle > 0 ? calculateDelta(row.angle, avgFinalAngle) : 0

                        return (
                          <tr key={rowIndex} className="hover:bg-purple-50">
                            <td className="border border-gray-300 p-3 font-bold text-center">{row.angle}</td>
                            {row.measurements.map((measurement, measIndex) => (
                              <td key={measIndex} className="border border-gray-300 p-3">
                                <Input
                                  type="number"
                                  value={measurement || ""}
                                  onChange={(e) =>
                                    updateExercise2(rowIndex, measIndex, Number.parseFloat(e.target.value) || 0)
                                  }
                                  placeholder="0"
                                  className="w-full text-center"
                                />
                              </td>
                            ))}
                            <td className="border border-gray-300 p-3 text-center font-semibold bg-purple-50">
                              {results.avg > 0 ? results.avg.toFixed(1) : "-"}
                            </td>
                            <td className="border border-gray-300 p-3 text-center font-bold bg-red-50 text-red-600">
                              {deltaE > 0 ? deltaE.toFixed(6) : "-"}
                            </td>
                            <td className="border border-gray-300 p-3 text-center font-bold bg-orange-50 text-orange-600">
                              {delta > 0 ? delta.toFixed(4) : "-"}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 p-4 bg-purple-50 rounded border border-purple-200">
                  <p className="text-sm text-purple-900">
                    <strong>Примечание:</strong> ΔE рассчитывается по формуле (1.55), δ - по формуле (1.56). При более
                    упругом ударе значение δ должно быть меньше, чем в упражнении 1.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="mt-8 bg-amber-50 border-amber-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-amber-900">Как использовать калькулятор</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-amber-900">
            <p>
              <strong>1. Введите параметры установки:</strong> Измерьте и введите длину нити L и массу шара m.
            </p>
            <p>
              <strong>2. Введите измерения:</strong> В таблицу введите три измерения угла отклонения после удара для
              каждого начального угла.
            </p>
            <div>
              <p>
                <strong>3. Автоматический расчет:</strong> Калькулятор автоматически вычислит:
              </p>
              <ul className="ml-4 mt-2 space-y-1">
                <li>• Среднее значение угла α</li>
                <li>• ΔE - потери энергии по формуле (1.55)</li>
                <li>• δ - доля потерянной энергии по формуле (1.56)</li>
              </ul>
            </div>
            <p>
              <strong>4. Погрешности:</strong> Используйте калькулятор погрешностей для оценки точности измерений.
            </p>
            <p>
              <strong>5. Сравнение:</strong> Упражнение 1 показывает большие потери энергии (δ ближе к 1), а упражнение
              2 - меньшие потери (δ меньше).
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
