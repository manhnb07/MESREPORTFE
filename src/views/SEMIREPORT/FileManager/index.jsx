// import React, { useState } from 'react';
// import { 
//   Card, 
//   Row, 
//   Col, 
//   Button, 
//   Typography, 
//   Space, 
//   message, 
//   Input, 
//   Divider, 
//   Tag, 
//   Tooltip,
//   Spin,
//   Alert,
//   Table,
//   Modal
// } from 'antd';
// import { 
//   DeleteOutlined, 
//   FolderOutlined, 
//   ExclamationCircleOutlined,
//   ReloadOutlined,
//   CheckCircleOutlined,
//   CloseCircleOutlined
// } from '@ant-design/icons';
// import axios from 'axios';

// const { Title, Text } = Typography;
// const { confirm } = Modal;

// const FileManager = () => {
//   const [loading, setLoading] = useState(false);
//   const [fileStatus, setFileStatus] = useState(null);
//   const [operationResult, setOperationResult] = useState(null);

//   // Kiểm tra trạng thái file
//   const checkFileStatus = async (fileName) => {
//     if (!fileName) {
//       message.error('Vui lòng nhập tên file');
//       return;
//     }
    
//     setLoading(true);
//     try {
//       const response = await axios.get(`/api/agent/check-file?fileName=${fileName}`);
//       setFileStatus(response.data.data);
//       message.success('Kiểm tra file thành công');
//     } catch (error) {
//       message.error('Lỗi kiểm tra file: ' + (error.response?.data?.message || error.message));
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Xóa file cũ
//   const deleteOldFile = async (fileName) => {
//     if (!fileName) {
//       message.error('Vui lòng nhập tên file');
//       return;
//     }
    
//     confirm({
//       title: 'Xác nhận xóa file',
//       content: `Bạn có chắc chắn muốn xóa file "${fileName}"?`,
//       icon: <ExclamationCircleOutlined />,
//       onOk: async () => {
//         setLoading(true);
//         try {
//           const response = await axios.post('/api/file-manager/delete-old', { fileName });
//           setOperationResult(response.data);
//           message.success('Xóa file thành công');
//         } catch (error) {
//           message.error('Lỗi xóa file: ' + (error.response?.data?.message || error.message));
//         } finally {
//           setLoading(false);
//         }
//       }
//     });
//   };

//   // Di chuyển file vào backup
//   const moveToBackup = async (fileName) => {
//     if (!fileName) {
//       message.error('Vui lòng nhập tên file');
//       return;
//     }
    
//     setLoading(true);
//     try {
//       const response = await axios.post('/api/file-manager/move-to-backup', { fileName });
//       setOperationResult(response.data);
//       message.success('Di chuyển file vào backup thành công');
//     } catch (error) {
//       message.error('Lỗi di chuyển file: ' + (error.response?.data?.message || error.message));
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Di chuyển file vào error
//   const moveToError = async (fileName, errorMessage) => {
//     if (!fileName) {
//       message.error('Vui lòng nhập tên file');
//       return;
//     }
    
//     setLoading(true);
//     try {
//       const response = await axios.post('/api/file-manager/move-to-error', { 
//         fileName, 
//         errorMessage: errorMessage || 'Unknown error' 
//       });
//       setOperationResult(response.data);
//       message.success('Di chuyển file vào error thành công');
//     } catch (error) {
//       message.error('Lỗi di chuyển file: ' + (error.response?.data?.message || error.message));
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Xóa tất cả file cũ
//   const deleteAllOldFiles = async () => {
//     confirm({
//       title: 'Xác nhận xóa tất cả file cũ',
//       content: 'Bạn có chắc chắn muốn xóa tất cả file cũ trong root directory?',
//       icon: <ExclamationCircleOutlined />,
//       onOk: async () => {
//         setLoading(true);
//         try {
//           const response = await axios.post('/api/file-manager/delete-all-old');
//           setOperationResult(response.data);
//           message.success('Xóa tất cả file cũ thành công');
//         } catch (error) {
//           message.error('Lỗi xóa tất cả file: ' + (error.response?.data?.message || error.message));
//         } finally {
//           setLoading(false);
//         }
//       }
//     });
//   };

//   // Di chuyển tất cả file vào backup
//   const moveAllToBackup = async () => {
//     setLoading(true);
//     try {
//       const response = await axios.post('/api/file-manager/move-all-to-backup');
//       setOperationResult(response.data);
//       message.success('Di chuyển tất cả file vào backup thành công');
//     } catch (error) {
//       message.error('Lỗi di chuyển tất cả file: ' + (error.response?.data?.message || error.message));
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div style={{ padding: '24px' }}>
//       <Title level={2}>📁 File Manager</Title>
//       <Text type="secondary">Quản lý file trên FTP server</Text>
      
//       <Divider />
      
//       <Row gutter={[24, 24]}>
//         {/* Panel 1: Kiểm tra file */}
//         <Col xs={24} lg={12}>
//           <Card title="🔍 Kiểm tra trạng thái file" bordered>
//             <Space direction="vertical" style={{ width: '100%' }}>
//               <Input
//                 placeholder="Nhập tên file (ví dụ: 5321W.xlsx)"
//                 onPressEnter={(e) => checkFileStatus(e.target.value)}
//               />
//               <Button 
//                 type="primary" 
//                 icon={<ReloadOutlined />}
//                 onClick={() => checkFileStatus(document.querySelector('input').value)}
//                 loading={loading}
//                 block
//               >
//                 Kiểm tra file
//               </Button>
              
//               {fileStatus && (
//                 <Alert
//                   message="Trạng thái file"
//                   description={
//                     <div>
//                       <p><strong>Tên file:</strong> {fileStatus.fileName}</p>
//                       <p><strong>Trong root:</strong> {fileStatus.inRoot ? '✅ Có' : '❌ Không'}</p>
//                       <p><strong>Trong backup:</strong> {fileStatus.inBackup ? '✅ Có' : '❌ Không'}</p>
//                       <p><strong>Trong error:</strong> {fileStatus.inError ? '✅ Có' : '❌ Không'}</p>
//                       {fileStatus.rootFiles && fileStatus.rootFiles.length > 0 && (
//                         <p><strong>Files trong root:</strong> {fileStatus.rootFiles.join(', ')}</p>
//                       )}
//                     </div>
//                   }
//                   type="info"
//                   showIcon
//                 />
//               )}
//             </Space>
//           </Card>
//         </Col>

//         {/* Panel 2: Thao tác file */}
//         <Col xs={24} lg={12}>
//           <Card title="⚙️ Thao tác file" bordered>
//             <Space direction="vertical" style={{ width: '100%' }}>
//               <Input
//                 placeholder="Nhập tên file để thao tác"
//                 id="fileInput"
//               />
              
//               <Row gutter={[8, 8]}>
//                 <Col span={8}>
//                   <Button 
//                     type="primary" 
//                     icon={<DeleteOutlined />}
//                     onClick={() => deleteOldFile(document.getElementById('fileInput').value)}
//                     loading={loading}
//                     block
//                     danger
//                   >
//                     Xóa file
//                   </Button>
//                 </Col>
//                 <Col span={8}>
//                   <Button 
//                     type="default" 
//                     icon={<FolderOutlined />}
//                     onClick={() => moveToBackup(document.getElementById('fileInput').value)}
//                     loading={loading}
//                     block
//                   >
//                     Move to Backup
//                   </Button>
//                 </Col>
//                 <Col span={8}>
//                   <Button 
//                     type="default" 
//                     icon={<ExclamationCircleOutlined />}
//                     onClick={() => moveToError(document.getElementById('fileInput').value)}
//                     loading={loading}
//                     block
//                   >
//                     Move to Error
//                   </Button>
//                 </Col>
//               </Row>
//             </Space>
//           </Card>
//         </Col>

//         {/* Panel 3: Thao tác hàng loạt */}
//         <Col xs={24}>
//           <Card title="🔄 Thao tác hàng loạt" bordered>
//             <Space>
//               <Button 
//                 type="primary" 
//                 icon={<DeleteOutlined />}
//                 onClick={deleteAllOldFiles}
//                 loading={loading}
//                 danger
//               >
//                 Xóa tất cả file cũ
//               </Button>
//               <Button 
//                 type="default" 
//                 icon={<FolderOutlined />}
//                 onClick={moveAllToBackup}
//                 loading={loading}
//               >
//                 Di chuyển tất cả vào backup
//               </Button>
//             </Space>
//           </Card>
//         </Col>

//         {/* Panel 4: Kết quả thao tác */}
//         {operationResult && (
//           <Col xs={24}>
//             <Card title="📊 Kết quả thao tác" bordered>
//               <Alert
//                 message={operationResult.success ? 'Thành công' : 'Lỗi'}
//                 description={operationResult.message}
//                 type={operationResult.success ? 'success' : 'error'}
//                 showIcon
//               />
              
//               {operationResult.data && (
//                 <div style={{ marginTop: 16 }}>
//                   <pre style={{ 
//                     background: '#f5f5f5', 
//                     padding: '12px', 
//                     borderRadius: '4px',
//                     fontSize: '12px',
//                     maxHeight: '300px',
//                     overflow: 'auto'
//                   }}>
//                     {JSON.stringify(operationResult.data, null, 2)}
//                   </pre>
//                 </div>
//               )}
//             </Card>
//           </Col>
//         )}
//       </Row>
//     </div>
//   );
// };

// export default FileManager;
