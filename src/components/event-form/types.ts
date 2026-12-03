export type Todo = {
  id: number
  title: string
  description: string
  done: boolean
}

export type TodoDraft = Omit<Todo, 'id'>

export type Person = {
  id: number
  name: string
  email: string
}

export type EventDetails = {
  title: string
  description: string
  date: string
  time: string
  price: string
  isPrivate: boolean
}
