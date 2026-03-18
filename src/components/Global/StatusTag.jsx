import { Tag } from 'antd';

const StatusTag = (props)=>{
    return(
        <Tag style={{fontSize: '15px'}} color={props.color}>
            {props.statusName}
        </Tag>
    );
};

export { StatusTag };