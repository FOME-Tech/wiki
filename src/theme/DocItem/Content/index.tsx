import type { WrapperProps } from '@docusaurus/types';
import type ContentType from '@theme/DocItem/Content';
import Content from '@theme-original/DocItem/Content';
import AskAi from '../../../components/AskAi';

export default function ContentWrapper(props: WrapperProps<typeof ContentType>) {
  return (
    <>
      <AskAi />
      <Content {...props} />
    </>
  );
}
