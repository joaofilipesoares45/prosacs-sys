export const numberForBrl = (value: number) => {
  return new Intl.NumberFormat('pt-br', { style: 'currency', currency: 'BRL' }).format(value)
}

export const getDate = (ins) => {

  const edit = new Date(ins.toDate())
  const obj = {
    data: edit.toLocaleDateString(),
    hora: edit.toLocaleTimeString().slice(0, 5)
  }
  return obj
}

export const getTotalValue = (lista) => {

  let sum = 0
  lista.forEach(element => {
    sum += element.produto.valor_venda * element.quant
  });

  return sum
}

export const sortByDate = (list) => {
  return list.sort((a, b) => {
    const dateA = new Date(a.data.toDate())
    const dateB = new Date(b.data.toDate())
    return dateB.getTime() - dateA.getTime()
  })
}