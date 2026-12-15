import { Container, type ContainerProps } from "@mui/material";

/** 全站共用 1200px 容器，左右留白由既有 Theme 管理。 */
export default function PageContainer(props: ContainerProps) {
  return <Container {...props} maxWidth="lg" />;
}
