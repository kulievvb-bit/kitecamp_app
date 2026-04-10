import { AppState } from '../types';

export function calculatePartnerModel(data: AppState) {
  let hotelGrossV = 0, hotelGrossI = 0;
  let kiteGrossV = 0, kiteGrossI = 0;

  // 1. Считаем вал по проектам (Гостиница и Кайт школа)
  data.clients.forEach(c => {
    const hotelVal = c.hotel || 0;
    const kiteVal = (c.camp || 0) + (c.indiv || 0) + (c.group || 0) + (c.rental || 0) + (c.equip || 0);

    if (c.owner === 'Владимир') {
      hotelGrossV += hotelVal;
      kiteGrossV += kiteVal;
    } else if (c.owner === 'Иван') {
      hotelGrossI += hotelVal;
      kiteGrossI += kiteVal;
    } else {
      hotelGrossV += hotelVal / 2;
      hotelGrossI += hotelVal / 2;
      kiteGrossV += kiteVal / 2;
      kiteGrossI += kiteVal / 2;
    }
  });

  const hotelTotal = hotelGrossV + hotelGrossI;
  const kiteTotal = kiteGrossV + kiteGrossI;
  const totalGross = hotelTotal + kiteTotal;

  // 2. Считаем доли участия в каждом проекте
  const hotelShareV = hotelTotal ? hotelGrossV / hotelTotal : 0;
  const hotelShareI = hotelTotal ? hotelGrossI / hotelTotal : 0;

  const kiteShareV = kiteTotal ? kiteGrossV / kiteTotal : 0;
  const kiteShareI = kiteTotal ? kiteGrossI / kiteTotal : 0;

  const overallShareV = totalGross ? (hotelGrossV + kiteGrossV) / totalGross : 0;
  const overallShareI = totalGross ? (hotelGrossI + kiteGrossI) / totalGross : 0;

  // 3. Распределяем расходы по проектам
  let expHotel = 0, expKite = 0, expGeneral = 0;
  let expPersonalV = 0, expPersonalI = 0;
  let analyticV = 0, analyticI = 0;

  data.expenses.forEach(e => {
    if (e.effect === 'Учитывать в проекте') {
      if (e.charge === 'Общий проект') {
        if (e.project === 'Гостиница') expHotel += e.amount;
        else if (e.project === 'Кайт школа') expKite += e.amount;
        else expGeneral += e.amount;
      } else if (e.charge === 'Владимир') {
        expPersonalV += e.amount;
      } else if (e.charge === 'Иван') {
        expPersonalI += e.amount;
      }
    } else {
      if (e.charge === 'Владимир') analyticV += e.amount;
      else if (e.charge === 'Иван') analyticI += e.amount;
    }
  });

  // 4. Распределяем оплату труда по проектам
  let workHotel = 0, workKite = 0, workGeneral = 0;
  let workV = 0, workI = 0;

  data.work.forEach(w => {
    if (w.project === 'Гостиница') workHotel += w.total;
    else if (w.project === 'Кайт школа') workKite += w.total;
    else workGeneral += w.total;

    if (w.person === 'Владимир') workV += w.total;
    if (w.person === 'Иван') workI += w.total;
  });

  // 5. Считаем нагрузку на каждого партнера пропорционально его доле в проекте
  const burdenHotelV = (expHotel + workHotel) * hotelShareV;
  const burdenHotelI = (expHotel + workHotel) * hotelShareI;

  const burdenKiteV = (expKite + workKite) * kiteShareV;
  const burdenKiteI = (expKite + workKite) * kiteShareI;

  const burdenGeneralV = (expGeneral + workGeneral) * overallShareV;
  const burdenGeneralI = (expGeneral + workGeneral) * overallShareI;

  const totalBurdenV = burdenHotelV + burdenKiteV + burdenGeneralV;
  const totalBurdenI = burdenHotelI + burdenKiteI + burdenGeneralI;

  // 6. Итоговый результат
  const resultV = (hotelGrossV + kiteGrossV) - totalBurdenV - expPersonalV + workV;
  const resultI = (hotelGrossI + kiteGrossI) - totalBurdenI - expPersonalI + workI;

  return {
    hotelGrossV, hotelGrossI, hotelTotal, hotelShareV, hotelShareI,
    kiteGrossV, kiteGrossI, kiteTotal, kiteShareV, kiteShareI,
    totalGross, overallShareV, overallShareI,
    expHotel, expKite, expGeneral, expPersonalV, expPersonalI, analyticV, analyticI,
    workHotel, workKite, workGeneral, workV, workI, workTotal: workHotel + workKite + workGeneral,
    totalBurdenV, totalBurdenI, resultV, resultI,
    expTotal: expHotel + expKite + expGeneral + expPersonalV + expPersonalI
  };
}
