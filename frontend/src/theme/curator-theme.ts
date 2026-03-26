import { createTheme, MantineColorsTuple } from '@mantine/core'

const curatorBlue: MantineColorsTuple = [
  '#f0f4ff',
  '#e0eaff',
  '#c0d0ff',
  '#99b3ff',
  '#799dff',
  '#5580ff',
  '#2d5fe8',
  '#0052cf',
  '#0041a8',
  '#003080',
]

export const curatorTheme = createTheme({
  primaryColor: 'curatorBlue',
  colors: { curatorBlue },
  fontFamily: 'Inter, sans-serif',
  headings: { fontFamily: 'Manrope, sans-serif' },
  defaultRadius: 'md',
  components: {
    Button: {
      defaultProps: {
        radius: 'xl',
      },
    },
    Card: {
      defaultProps: {
        radius: 'md',
        shadow: 'none',
      },
    },
  },
})
